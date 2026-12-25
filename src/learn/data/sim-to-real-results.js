// Written by make-results.py from public/learn-code/sim-to-real/results/ (report.py, hand_scores.py) and gaps.py.stdout.txt.
/** Share of 200 hidden machines on which a policy works, in %. runs: every training run. */
export const arms = [
 {
  "name": "one setting",
  "inside": {
   "runs": [
    59.0,
    59.5,
    62.0,
    62.0,
    62.0,
    62.5,
    62.5,
    63.5,
    64.0,
    65.0
   ],
   "middle": 62.4,
   "low": 55.3,
   "high": 68.9
  }
 },
 {
  "name": "narrow range",
  "inside": {
   "runs": [
    60.0,
    63.0,
    64.5,
    66.5,
    67.0,
    67.0,
    68.0,
    68.0,
    69.5,
    71.0
   ],
   "middle": 66.8,
   "low": 59.8,
   "high": 73.2
  }
 },
 {
  "name": "wide range, last look only",
  "inside": {
   "runs": [
    70.0,
    70.5,
    71.5,
    73.0,
    73.0,
    73.5,
    74.0,
    74.0,
    75.0,
    76.0
   ],
   "middle": 73.2,
   "low": 67.1,
   "high": 78.9
  }
 },
 {
  "name": "wide range, + own pushes",
  "inside": {
   "runs": [
    83.0,
    83.0,
    83.5,
    83.5,
    84.5,
    84.5,
    85.0,
    87.0,
    87.0,
    88.5
   ],
   "middle": 84.7,
   "low": 80.1,
   "high": 89.5
  }
 },
 {
  "name": "wide range, + past looks",
  "inside": {
   "runs": [
    88.0,
    89.0,
    91.5,
    93.5,
    94.5,
    94.5,
    95.5,
    95.5,
    95.5,
    97.5
   ],
   "middle": 94.2,
   "low": 89.9,
   "high": 97.1
  }
 },
 {
  "name": "first try: lower learning rate",
  "inside": {
   "runs": [
    78.0,
    78.5,
    81.5,
    82.5,
    83.0,
    84.5,
    85.0,
    86.0,
    87.5,
    89.5
   ],
   "middle": 83.7,
   "low": 78.3,
   "high": 88.8
  }
 },
 {
  "name": "first try, but 300 updates",
  "inside": {
   "runs": [
    90.0,
    93.5,
    93.5,
    94.0,
    94.5,
    95.0,
    95.0,
    95.5,
    95.5,
    96.0
   ],
   "middle": 94.6,
   "low": 91.3,
   "high": 97.3
  }
 },
 {
  "name": "one step share for all",
  "hand": true,
  "inside": {
   "runs": [
    75.0
   ],
   "middle": 75.0,
   "low": 69.0,
   "high": 81.0
  }
 },
 {
  "name": "sorting rule",
  "hand": true,
  "inside": {
   "runs": [
    100.0
   ],
   "middle": 100.0,
   "low": 98.2,
   "high": 100.0
  }
 },
 {
  "name": "rule that is told the settings",
  "hand": true,
  "inside": {
   "runs": [
    100.0
   ],
   "middle": 100.0,
   "low": 98.2,
   "high": 100.0
  }
 }
];
/** Good trays in % for the step shares 0.8, 0.4 and 0.15 when one thing changes. */
export const gaps = [{"name": "mass × 2", "short": "mass × 2", "good": [100, 100, 100]}, {"name": "mass × 4", "short": "mass × 4", "good": [100, 100, 100]}, {"name": "motor × 2", "short": "motor × 2", "good": [100, 100, 100]}, {"name": "motor × 0.5", "short": "motor × 0.5", "good": [100, 100, 18]}, {"name": "grease × 2", "short": "grease × 2", "good": [100, 100, 16]}, {"name": "pushes one step late", "short": "1 step late", "good": [0, 100, 100]}, {"name": "two steps late", "short": "2 steps late", "good": [0, 22, 100]}, {"name": "three steps late", "short": "3 steps late", "good": [0, 0, 100]}, {"name": "sensor noise 0.5 cm", "short": "noise 0.5 cm", "good": [95, 100, 100]}, {"name": "push limit one half", "short": "push limit half", "good": [100, 100, 100]}, {"name": "sticking 5%", "short": "sticking 5%", "good": [100, 100, 0]}];
/** The alarm of the sorting rule: 1% false alarms on tuning machines. */
export const alarmAt = 1305.6762733922365;
