// Results of the lesson's programs, for its charts. Written from their saved arrays; intervals are 95%.
// Units: points of accuracy. The programs are in public/learn-code/text-preprocessing/.

/** cleaning_ablation.py: each recipe minus lower-case words. */
export const ablation = {
 "sizes": [
  {
   "n": 500,
   "base": 79.95,
   "rows": [
    {
     "recipe": "whitespace",
     "gain": -2.5285,
     "low": -2.8445,
     "high": -2.21531
    },
    {
     "recipe": "words, case kept",
     "gain": -1.17059,
     "low": -1.42849,
     "high": -0.93512
    },
    {
     "recipe": "repair",
     "gain": -0.15932,
     "low": -0.40379,
     "high": 0.08238
    },
    {
     "recipe": "repair, no numbers",
     "gain": -0.14866,
     "low": -0.43013,
     "high": 0.13812
    },
    {
     "recipe": "repair, no stop words",
     "gain": 0.62063,
     "low": 0.25448,
     "high": 0.9655
    },
    {
     "recipe": "repair, endings cut",
     "gain": 0.33664,
     "low": 0.04387,
     "high": 0.59742
    },
    {
     "recipe": "all steps",
     "gain": 0.88927,
     "low": 0.4711,
     "high": 1.28213
    }
   ]
  },
  {
   "n": 20000,
   "base": 90.19,
   "rows": [
    {
     "recipe": "words, case kept",
     "gain": -0.09199,
     "low": -0.24589,
     "high": 0.07005
    },
    {
     "recipe": "repair",
     "gain": -0.38264,
     "low": -0.52262,
     "high": -0.24368
    },
    {
     "recipe": "all steps",
     "gain": -0.26598,
     "low": -0.4804,
     "high": -0.04276
    }
   ]
  }
 ]
};

/** split_effect.py: accuracy with near-copies present minus accuracy without them. */
export const splitEffect = [
 {
  "kind": "natural",
  "model": "LR",
  "name": "published split, logistic regression",
  "matched": [
   1.33333,
   0.57366,
   2.25795
  ],
  "unmatched": [
   -0.01574,
   -0.16063,
   0.14457
  ],
  "all": [
   0.20526,
   0.02634,
   0.39245
  ]
 },
 {
  "kind": "natural",
  "model": "NN",
  "name": "published split, nearest neighbour",
  "matched": [
   2.95582,
   1.03832,
   4.84672
  ],
  "unmatched": [
   -0.07238,
   -0.22935,
   0.07864
  ],
  "all": [
   0.42368,
   0.07357,
   0.77166
  ]
 },
 {
  "kind": "stress",
  "model": "LR",
  "name": "stress test, logistic regression",
  "matched": [
   2.66667,
   1.40994,
   3.96471
  ],
  "unmatched": [
   -0.31471,
   -0.67813,
   0.05984
  ],
  "all": [
   0.17368,
   -0.22334,
   0.56285
  ]
 },
 {
  "kind": "stress",
  "model": "NN",
  "name": "stress test, nearest neighbour",
  "matched": [
   6.23293,
   4.42118,
   8.0524
  ],
  "unmatched": [
   -0.56019,
   -1.0052,
   -0.07859
  ],
  "all": [
   0.55263,
   0.06322,
   1.01848
  ]
 }
];

/** serve_mismatch.py: change from the matched cell; rows are training recipes, columns serving recipes. */
export const mismatch = {
 "recipes": [
  "words, case kept",
  "lower-case words",
  "repair",
  "all steps"
 ],
 "short": [
  "case",
  "lower",
  "repair",
  "all"
 ],
 "loss": [
  [
   0,
   -5.58896,
   -6.21559,
   -9.38871
  ],
  [
   -8.04213,
   0,
   -0.60929,
   -1.74922
  ],
  [
   -8.59676,
   -0.24932,
   0,
   -1.28125
  ],
  [
   -12.79515,
   -1.64389,
   -1.5519,
   0
  ]
 ]
};

/** near_duplicates.py: [threshold, test rows with a training row at least that similar]. */
export const matchedTestRows = [[0.3, 1694], [0.4, 1502], [0.5, 1245], [0.6, 965], [0.7, 695], [0.8, 454], [0.9, 68], [1, 32]];

/** sentence_ends.py: share of a word's uses that carry a period. */
export const periodShare = {"said": 0.1494, "monday": 0.186, "no": 0.4048, "sept": 0.8567, "st": 0.8739, "corp": 0.9355, "inc": 0.9637, "calif": 0.9909};

/** entity_case.py: names found in the written line; [start, end, type]. */
export const taggedLine = {"line": "Maria Lund of Harbour Bank flew from Oslo to New York to meet Acme Corp.", "forms": [["as typed", [[0, 10, "PER"], [14, 26, "ORG"], [37, 41, "LOC"], [45, 53, "LOC"], [62, 71, "ORG"]]], ["lower case", [[37, 38, "LOC"], [39, 41, "LOC"]]], ["UPPER CASE", [[0, 5, "ORG"], [14, 24, "MISC"], [37, 40, "ORG"], [49, 50, "LOC"]]]]};
