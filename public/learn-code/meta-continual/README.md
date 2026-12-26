# Programs of the lesson "Meta-Learning for Continual Learning"

Python 3.12 with NumPy 2.4; nothing else is needed. Every program runs on one processor thread.

| File | What it does | Time on one thread |
|---|---|---|
| `by_hand.py` | the two-jar example of sections 1 to 3, in exact fractions (`by_hand.stdout.txt`) | under a second |
| `honey.py` | the invented cellar: honeys, seasons, the small networks and the three ways to train them, with the slope through a whole season (`oml_slope`) | library |
| `learners.py` | ways of learning with a fixed way of seeing: plain and weighted steps, replay on the last layer, averages, averages with spread, two averages, every jar kept | library |
| `whole.py` | the whole network learns during a season: plain steps, replay, single steps with a pull back | library |
| `test_slopes.py` | slopes against finite differences; sums do not depend on the order; tiny steps are sums (`test_slopes.stdout.txt`) | 2 s |
| `train_nets.py` | trains the networks of several worlds side by side | about 15 s a world |
| `part_a.py` | section 5 and 6: six ways of seeing times ten learners, three cases | tuning 170 s a world, finals 12 s a world |
| `part_b.py` | section 7: whole-network learners and sums, at home and abroad | tuning 25 to 60 s a region, finals 9 to 18 s a world |
| `choose.py` | picks every setting from the tuning runs and writes `settings.json` | under a second |
| `report.py` | tables and intervals of the final runs (`report.stdout.txt`, `runs/summary.json`) | under a second |

To repeat everything:

```
python train_nets.py 1200 pre,mean,oml,omlu 4190
python part_a.py tune 4190
python part_b.py tune 4190 home
python part_b.py tune 4190 abroad 10
python choose.py
python train_nets.py 1200 pre,mean,oml 4101 4102 4103 4104 4105 4106 4107 4108
for each world 4101 to 4108:  python part_a.py final <world>   and   python part_b.py final <world>
python report.py
```

`runs/` holds what these calls wrote: the trained networks (`nets_*.npz`), every tuning score (`a_tune_4190.json`, `b_tune_4190_*.json`), the final scores of every season (`a_final_*.json`, `b_final_*.json`) and `summary.json`. Networks of world 4191 were trained and not used (see `data-provenance.md`).
