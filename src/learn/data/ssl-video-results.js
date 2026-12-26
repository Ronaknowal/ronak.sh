// Written by public/learn-code/ssl-video/make_results.py from the saved
// runs in public/learn-code/ssl-video/runs/ and the saved outputs beside
// them. Do not edit by hand: check_claims.py compares the page with the
// same sources. Five digits are kept so that a readout rounds only once.
export const results = {
 "seeds": [
  3001,
  3002,
  3003,
  3004,
  3005,
  3006
 ],
 "arms": [
  "place by place",
  "tube",
  "blocks through time"
 ],
 "step": 2500,
 "worlds": {
  "pretraining": 310,
  "exam": 311,
  "tuning": [
   301,
   302
  ]
 },
 "share": 0.75,
 "chance": 0.25,
 "films": {
  "changedPixels": 0.0169,
  "engineCovers": 0.0417
 },
 "leak": [
  {
   "way": "place by place",
   "share": 0.25,
   "hidden": 0.25,
   "justBefore": 0.63,
   "anyEarlier": 0.779,
   "anyTime": 0.999,
   "coins": 0.999,
   "fillJust": 0.873,
   "fillNearest": 0.859,
   "fillSideways": -0.18,
   "ceiling": 0.975
  },
  {
   "way": "place by place",
   "share": 0.5,
   "hidden": 0.5,
   "justBefore": 0.43,
   "anyEarlier": 0.694,
   "anyTime": 0.98,
   "coins": 0.969,
   "fillJust": 0.878,
   "fillNearest": 0.861,
   "fillSideways": -0.356,
   "ceiling": 0.975
  },
  {
   "way": "place by place",
   "share": 0.75,
   "hidden": 0.75,
   "justBefore": 0.209,
   "anyEarlier": 0.456,
   "anyTime": 0.776,
   "coins": 0.763,
   "fillJust": 0.871,
   "fillNearest": 0.838,
   "fillSideways": -0.433,
   "ceiling": 0.975
  },
  {
   "way": "place by place",
   "share": 0.9,
   "hidden": 0.903,
   "justBefore": 0.082,
   "anyEarlier": 0.213,
   "anyTime": 0.407,
   "coins": 0.41,
   "fillJust": 0.878,
   "fillNearest": 0.837,
   "fillSideways": -0.261,
   "ceiling": 0.975
  },
  {
   "way": "place by place",
   "share": 0.95,
   "hidden": 0.944,
   "justBefore": 0.047,
   "anyEarlier": 0.133,
   "anyTime": 0.256,
   "coins": 0.226,
   "fillJust": 0.877,
   "fillNearest": 0.841,
   "fillSideways": -0.163,
   "ceiling": 0.975
  },
  {
   "way": "tube",
   "share": 0.25,
   "hidden": 0.25,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.117,
   "ceiling": 0.975
  },
  {
   "way": "tube",
   "share": 0.5,
   "hidden": 0.5,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.354,
   "ceiling": 0.975
  },
  {
   "way": "tube",
   "share": 0.75,
   "hidden": 0.75,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.521,
   "ceiling": 0.975
  },
  {
   "way": "tube",
   "share": 0.9,
   "hidden": 0.917,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.291,
   "ceiling": 0.975
  },
  {
   "way": "tube",
   "share": 0.95,
   "hidden": 0.917,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.297,
   "ceiling": 0.975
  },
  {
   "way": "whole pictures",
   "share": 0.25,
   "hidden": 0.333,
   "justBefore": 0.662,
   "anyEarlier": 0.775,
   "anyTime": 1.0,
   "coins": null,
   "fillJust": 0.874,
   "fillNearest": 0.869,
   "fillSideways": 0.0,
   "ceiling": 0.975
  },
  {
   "way": "whole pictures",
   "share": 0.5,
   "hidden": 0.5,
   "justBefore": 0.518,
   "anyEarlier": 0.769,
   "anyTime": 1.0,
   "coins": null,
   "fillJust": 0.875,
   "fillNearest": 0.86,
   "fillSideways": 0.0,
   "ceiling": 0.975
  },
  {
   "way": "whole pictures",
   "share": 0.75,
   "hidden": 0.667,
   "justBefore": 0.319,
   "anyEarlier": 0.653,
   "anyTime": 1.0,
   "coins": null,
   "fillJust": 0.877,
   "fillNearest": 0.85,
   "fillSideways": 0.0,
   "ceiling": 0.975
  },
  {
   "way": "whole pictures",
   "share": 0.9,
   "hidden": 0.833,
   "justBefore": 0.174,
   "anyEarlier": 0.52,
   "anyTime": 1.0,
   "coins": null,
   "fillJust": 0.877,
   "fillNearest": 0.834,
   "fillSideways": 0.0,
   "ceiling": 0.975
  },
  {
   "way": "whole pictures",
   "share": 0.95,
   "hidden": 0.833,
   "justBefore": 0.173,
   "anyEarlier": 0.505,
   "anyTime": 1.0,
   "coins": null,
   "fillJust": 0.871,
   "fillNearest": 0.83,
   "fillSideways": 0.0,
   "ceiling": 0.975
  },
  {
   "way": "blocks through time",
   "share": 0.25,
   "hidden": 0.25,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.196,
   "ceiling": 0.974
  },
  {
   "way": "blocks through time",
   "share": 0.5,
   "hidden": 0.5,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.484,
   "ceiling": 0.975
  },
  {
   "way": "blocks through time",
   "share": 0.75,
   "hidden": 0.75,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.482,
   "ceiling": 0.975
  },
  {
   "way": "blocks through time",
   "share": 0.9,
   "hidden": 0.917,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.325,
   "ceiling": 0.975
  },
  {
   "way": "blocks through time",
   "share": 0.95,
   "hidden": 0.917,
   "justBefore": 0.0,
   "anyEarlier": 0.0,
   "anyTime": 0.0,
   "coins": null,
   "fillJust": null,
   "fillNearest": null,
   "fillSideways": -0.313,
   "ceiling": 0.975
  }
 ],
 "ceilings": {
  "greyMiss": 0.0354,
  "dustShare": 0.282,
  "grainShare": 0.025,
  "placeCeiling": 0.975,
  "tubeCeiling": 0.692,
  "ladder": [
   0.25,
   0.5,
   0.75,
   1.0,
   1.0,
   1.0
  ],
  "ends": 0.25
 },
 "rules": [
  {
   "rule": "the whole film, raw",
   "engine": 0.606,
   "engineMost": 0.32,
   "timetable": 0.399,
   "timetableMost": 0.36,
   "columns": 1152,
   "blank": 0
  },
  {
   "rule": "one picture, raw",
   "engine": 0.591,
   "engineMost": 0.33,
   "timetable": 0.262,
   "timetableMost": 0.32,
   "columns": 192,
   "blank": 0
  },
  {
   "rule": "the two end pictures, raw",
   "engine": 0.627,
   "engineMost": 0.34,
   "timetable": 0.261,
   "timetableMost": 0.52,
   "columns": 384,
   "blank": 0
  },
  {
   "rule": "the first two pictures, raw",
   "engine": 0.597,
   "engineMost": 0.34,
   "timetable": 0.286,
   "timetableMost": 0.29,
   "columns": 384,
   "blank": 0
  },
  {
   "rule": "raw, minus the film's average",
   "engine": 0.636,
   "engineMost": 0.3,
   "timetable": 0.476,
   "timetableMost": 0.3,
   "columns": 1152,
   "blank": 0
  },
  {
   "rule": "found engine: places and steps",
   "engine": 0.471,
   "engineMost": 0.32,
   "timetable": 0.704,
   "timetableMost": 0.29,
   "columns": 52,
   "blank": 0
  },
  {
   "rule": "found engine, with its cut-out",
   "engine": 0.622,
   "engineMost": 0.26,
   "timetable": 0.966,
   "timetableMost": 0.27,
   "columns": 104,
   "blank": 0
  }
 ],
 "copyRule": {
  "place by place": {
   "miss": 0.6177,
   "fills": 0.3823,
   "withCopy": 0.4583
  },
  "tube": {
   "miss": 1.0,
   "fills": 0.0,
   "withCopy": 0.0
  },
  "blocks through time": {
   "miss": 1.0,
   "fills": 0.0,
   "withCopy": 0.0
  }
 },
 "swapRule": {
  "own film": {
   "sharesDisplay": 1.0,
   "ruleFills": 0.506
  },
  "same display": {
   "sharesDisplay": 0.95,
   "ruleFills": 0.4171
  },
  "another display": {
   "sharesDisplay": 0.0,
   "ruleFills": -0.3058
  }
 },
 "fill": {
  "place by place": {
   "place by place": {
    "seeds": [
     0.227,
     0.2183,
     0.2219,
     0.2183,
     0.2203,
     0.2233
    ],
    "mean": 0.2215
   },
   "tube": {
    "seeds": [
     0.727,
     0.7379,
     0.73,
     0.7274,
     0.7392,
     0.7297
    ],
    "mean": 0.7319
   },
   "blocks through time": {
    "seeds": [
     0.7359,
     0.7503,
     0.7408,
     0.7367,
     0.751,
     0.739
    ],
    "mean": 0.7423
   }
  },
  "tube": {
   "place by place": {
    "seeds": [
     0.6979,
     0.6865,
     0.6968,
     0.7047,
     0.687,
     0.7037
    ],
    "mean": 0.6961
   },
   "tube": {
    "seeds": [
     0.7063,
     0.6916,
     0.6998,
     0.7108,
     0.698,
     0.7073
    ],
    "mean": 0.7023
   },
   "blocks through time": {
    "seeds": [
     0.7159,
     0.7015,
     0.7087,
     0.7192,
     0.7073,
     0.7152
    ],
    "mean": 0.7113
   }
  },
  "blocks through time": {
   "place by place": {
    "seeds": [
     0.7091,
     0.695,
     0.7015,
     0.6988,
     0.7013,
     0.7076
    ],
    "mean": 0.7022
   },
   "tube": {
    "seeds": [
     0.716,
     0.7021,
     0.7107,
     0.7073,
     0.7024,
     0.708
    ],
    "mean": 0.7077
   },
   "blocks through time": {
    "seeds": [
     0.724,
     0.7098,
     0.7179,
     0.714,
     0.71,
     0.7158
    ],
    "mean": 0.7153
   }
  }
 },
 "exams": {
  "place by place": {
   "engine": {
    "seeds": [
     0.696,
     0.627,
     0.634,
     0.665,
     0.649,
     0.65
    ],
    "mean": 0.6535,
    "mostUsed": 0.3
   },
   "timetable": {
    "seeds": [
     0.392,
     0.488,
     0.608,
     0.468,
     0.498,
     0.548
    ],
    "mean": 0.5003,
    "mostUsed": 0.33
   }
  },
  "tube": {
   "engine": {
    "seeds": [
     0.456,
     0.489,
     0.531,
     0.503,
     0.526,
     0.464
    ],
    "mean": 0.4948,
    "mostUsed": 0.35
   },
   "timetable": {
    "seeds": [
     0.259,
     0.268,
     0.262,
     0.26,
     0.305,
     0.254
    ],
    "mean": 0.268,
    "mostUsed": 0.6
   }
  },
  "blocks through time": {
   "engine": {
    "seeds": [
     0.372,
     0.511,
     0.445,
     0.481,
     0.453,
     0.466
    ],
    "mean": 0.4547,
    "mostUsed": 0.36
   },
   "timetable": {
    "seeds": [
     0.264,
     0.249,
     0.264,
     0.275,
     0.26,
     0.281
    ],
    "mean": 0.2655,
    "mostUsed": 0.36
   }
  },
  "untrained": {
   "engine": {
    "seeds": [
     0.45,
     0.461,
     0.485,
     0.44,
     0.461,
     0.459
    ],
    "mean": 0.4593,
    "mostUsed": 0.35
   },
   "timetable": {
    "seeds": [
     0.28,
     0.281,
     0.291,
     0.291,
     0.256,
     0.285
    ],
    "mean": 0.2807,
    "mostUsed": 0.51
   }
  }
 },
 "examsPlain": {
  "place by place": {
   "engine": {
    "seeds": [
     0.682,
     0.694,
     0.713,
     0.706,
     0.675,
     0.722
    ],
    "mean": 0.6987,
    "mostUsed": 0.33
   },
   "timetable": {
    "seeds": [
     0.376,
     0.43,
     0.567,
     0.454,
     0.467,
     0.5
    ],
    "mean": 0.4657,
    "mostUsed": 0.32
   }
  },
  "tube": {
   "engine": {
    "seeds": [
     0.473,
     0.551,
     0.592,
     0.51,
     0.606,
     0.501
    ],
    "mean": 0.5388,
    "mostUsed": 0.36
   },
   "timetable": {
    "seeds": [
     0.259,
     0.26,
     0.257,
     0.256,
     0.284,
     0.253
    ],
    "mean": 0.2615,
    "mostUsed": 0.38
   }
  },
  "blocks through time": {
   "engine": {
    "seeds": [
     0.43,
     0.55,
     0.489,
     0.5,
     0.507,
     0.483
    ],
    "mean": 0.4932,
    "mostUsed": 0.38
   },
   "timetable": {
    "seeds": [
     0.247,
     0.251,
     0.257,
     0.251,
     0.238,
     0.268
    ],
    "mean": 0.252,
    "mostUsed": 0.49
   }
  },
  "untrained": {
   "engine": {
    "seeds": [
     0.413,
     0.431,
     0.435,
     0.432,
     0.469,
     0.439
    ],
    "mean": 0.4365,
    "mostUsed": 0.37
   },
   "timetable": {
    "seeds": [
     0.239,
     0.28,
     0.297,
     0.27,
     0.257,
     0.287
    ],
    "mean": 0.2717,
    "mostUsed": 0.52
   }
  }
 },
 "swapArms": {
  "place by place": {
   "ownFilm": 0.217,
   "sameDisplay": 0.3458,
   "anotherDisplay": 1.2803,
   "rise": [
    1.0632,
    1.0556,
    1.0709
   ],
   "above": 6,
   "wilson": [
    0.61,
    1.0
   ]
  },
  "tube": {
   "ownFilm": 0.6961,
   "sameDisplay": 0.7168,
   "anotherDisplay": 0.7689,
   "rise": [
    0.0729,
    0.0539,
    0.0918
   ],
   "above": 0,
   "wilson": [
    0.0,
    0.39
   ]
  },
  "blocks through time": {
   "ownFilm": 0.7014,
   "sameDisplay": 0.7171,
   "anotherDisplay": 0.7647,
   "rise": [
    0.0634,
    0.0504,
    0.0763
   ],
   "above": 0,
   "wilson": [
    0.0,
    0.39
   ]
  }
 },
 "tests": {
  "E2": [
   0.4746,
   0.4666,
   0.4826
  ],
  "E3": [
   0.0296,
   0.017,
   0.0421
  ],
  "E6 tube minus place": [
   -0.2323,
   -0.3121,
   -0.1526
  ],
  "E6 blocks minus place": [
   -0.2348,
   -0.3107,
   -0.1589
  ],
  "E6 blocks minus tube": [
   -0.0025,
   -0.0296,
   0.0246
  ],
  "E9 timetable": [
   -0.0025,
   -0.0296,
   0.0246
  ],
  "E9 engine": [
   -0.0402,
   -0.0896,
   0.0092
  ],
  "E9 fill tube": [
   0.0054,
   -0.0008,
   0.0117
  ],
  "place by place minus untrained, engine": [
   0.1942,
   0.1563,
   0.2321
  ],
  "place by place minus untrained, timetable": [
   0.2197,
   0.1448,
   0.2945
  ],
  "tube minus untrained, engine": [
   0.0355,
   0.0074,
   0.0636
  ],
  "tube minus untrained, timetable": [
   -0.0127,
   -0.0452,
   0.0199
  ],
  "blocks through time minus untrained, engine": [
   -0.0047,
   -0.0558,
   0.0464
  ],
  "blocks through time minus untrained, timetable": [
   -0.0152,
   -0.0294,
   -0.001
  ],
  "place by place minus untrained, engine, plain": [
   0.2622,
   0.2324,
   0.2919
  ],
  "place by place minus untrained, timetable, plain": [
   0.194,
   0.1433,
   0.2447
  ],
  "tube minus untrained, engine, plain": [
   0.1023,
   0.059,
   0.1456
  ],
  "tube minus untrained, timetable, plain": [
   -0.0102,
   -0.0393,
   0.019
  ],
  "blocks through time minus untrained, engine, plain": [
   0.0567,
   0.02,
   0.0933
  ],
  "blocks through time minus untrained, timetable, plain": [
   -0.0197,
   -0.0364,
   -0.003
  ],
  "tube minus place by place, engine": [
   -0.1587,
   -0.2104,
   -0.1069
  ],
  "tube minus place by place, engine, plain": [
   -0.1598,
   -0.2219,
   -0.0977
  ],
  "tube minus place by place, timetable, plain": [
   -0.2042,
   -0.2742,
   -0.1341
  ],
  "blocks through time minus place by place, engine": [
   -0.1988,
   -0.2701,
   -0.1275
  ],
  "blocks through time minus place by place, engine, plain": [
   -0.2055,
   -0.2496,
   -0.1614
  ],
  "blocks through time minus place by place, timetable, plain": [
   -0.2137,
   -0.2772,
   -0.1501
  ],
  "place by place minus the best rule, engine": [
   0.0175,
   -0.0084,
   0.0434
  ],
  "place by place minus the best rule, engine, plain": [
   0.0627,
   0.0435,
   0.0818
  ],
  "tube minus the best rule, engine": [
   -0.1412,
   -0.1738,
   -0.1085
  ],
  "tube minus the best rule, engine, plain": [
   -0.0972,
   -0.1529,
   -0.0415
  ],
  "blocks through time minus the best rule, engine": [
   -0.1813,
   -0.2304,
   -0.1323
  ],
  "blocks through time minus the best rule, engine, plain": [
   -0.1428,
   -0.1837,
   -0.102
  ],
  "place by place minus the best rule, timetable": [
   -0.4657,
   -0.5425,
   -0.3888
  ],
  "place by place minus the best rule, timetable, plain": [
   -0.5003,
   -0.5682,
   -0.4325
  ],
  "tube minus the best rule, timetable": [
   -0.698,
   -0.7176,
   -0.6784
  ],
  "tube minus the best rule, timetable, plain": [
   -0.7045,
   -0.7163,
   -0.6927
  ],
  "blocks through time minus the best rule, timetable": [
   -0.7005,
   -0.7123,
   -0.6887
  ],
  "blocks through time minus the best rule, timetable, plain": [
   -0.714,
   -0.7245,
   -0.7035
  ]
 },
 "searchExams": {
  "place by place": [
   {
    "rate": 0.001,
    "fill": 0.2732,
    "engine": 0.57,
    "engineMost": 0.33,
    "timetable": 0.344,
    "timetableMost": 0.3
   },
   {
    "rate": 0.002,
    "fill": 0.2634,
    "engine": 0.631,
    "engineMost": 0.33,
    "timetable": 0.3435,
    "timetableMost": 0.32
   },
   {
    "rate": 0.004,
    "fill": 0.3166,
    "engine": 0.5585,
    "engineMost": 0.34,
    "timetable": 0.3575,
    "timetableMost": 0.31
   },
   {
    "rate": 0.008,
    "fill": 0.2344,
    "engine": 0.656,
    "engineMost": 0.31,
    "timetable": 0.4785,
    "timetableMost": 0.28
   },
   {
    "rate": 0.016,
    "fill": 0.2526,
    "engine": 0.5515,
    "engineMost": 0.3,
    "timetable": 0.515,
    "timetableMost": 0.3
   }
  ],
  "tube": [
   {
    "rate": 0.001,
    "fill": 0.7337,
    "engine": 0.574,
    "engineMost": 0.34,
    "timetable": 0.282,
    "timetableMost": 0.98
   },
   {
    "rate": 0.002,
    "fill": 0.7257,
    "engine": 0.7035,
    "engineMost": 0.34,
    "timetable": 0.3085,
    "timetableMost": 0.38
   },
   {
    "rate": 0.004,
    "fill": 0.724,
    "engine": 0.634,
    "engineMost": 0.4,
    "timetable": 0.297,
    "timetableMost": 0.91
   },
   {
    "rate": 0.008,
    "fill": 0.7344,
    "engine": 0.405,
    "engineMost": 0.45,
    "timetable": 0.291,
    "timetableMost": 1.0
   },
   {
    "rate": 0.016,
    "fill": 0.7391,
    "engine": 0.3135,
    "engineMost": 0.39,
    "timetable": 0.286,
    "timetableMost": 1.0
   }
  ]
 },
 "searchSteps": 2000,
 "tuningBestRule": {
  "engine": 0.656,
  "timetable": 0.963
 },
 "supervised": {
  "0.002": {
   "seeds": [
    0.2795,
    0.321,
    0.326
   ],
   "mean": 0.3088
  },
  "0.004": {
   "seeds": [
    0.3615,
    0.368,
    0.3885
   ],
   "mean": 0.3727
  },
  "0.008": {
   "seeds": [
    0.336,
    0.337,
    0.411
   ],
   "mean": 0.3613
  },
  "0.016": {
   "seeds": [
    0.2655,
    0.302,
    0.3495
   ],
   "mean": 0.3057
  }
 },
 "search": {
  "place by place": {
   "0.001": 0.2732,
   "0.002": 0.2634,
   "0.004": 0.3166,
   "0.008": 0.2344,
   "0.016": 0.2526
  },
  "tube": {
   "0.001": 0.7337,
   "0.002": 0.7257,
   "0.004": 0.724,
   "0.008": 0.7344,
   "0.016": 0.7391
  }
 },
 "bestRule": {
  "engine": {
   "name": "raw, minus the film's average",
   "score": 0.636
  },
  "timetable": {
   "name": "found engine, with its cut-out",
   "score": 0.966
  }
 }
};
