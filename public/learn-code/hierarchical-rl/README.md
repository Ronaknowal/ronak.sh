# Hierarchical RL: the programs

Python 3 with NumPy. Run everything from this folder; no graphics card is needed. We used Python 3.12 and NumPy 2.4. Times are for one core
of a laptop that was also doing other work.

| Program | What it does |
|---|---|
| `fields.py` | The four fields, the moves, the options (`start`, `policy`, `ends`, `run`). The other programs import it. |
| `whistle_value.py` | The value of a choice that takes a random time; the rule for a walk that is cut inside an option. Seconds. |
| `options_plan.py` | Value iteration with and without whistles, work counted; the best plan with gates only, and other programs. Seconds. |
| `first_arrival.py` | Mean time to the first arrival of a dog that chooses at random, from linear equations. About a minute. |
| `look_inside.py` | Looking inside an option never changes the best value when moves are learned too: 200 random worlds. Half a minute. |
| `whistles.py` | The learning runs. `python whistles.py same trough 9001 100`, or `python whistles.py own trough moves 1.0 9001 100`. Seconds to a few minutes each. |
| `goals.py` | One table for every goal. `python goals.py later 0.5 9201 30`. One or two minutes. |
| `goal_order.py` | Added after a review: do later goals help by the goals or by the order of the updates? 10 runs each, a minute or two. |
| `plank.py` | Relabelling when luck decides. About a minute. |
| `option_critic_exact.py` | The two gradients of option-critic with exact values. `python option_critic_exact.py 0 0.01 0.05`. A few minutes. |
| `whistle_tables.py` | All tables and intervals of sections 6 to 8 and the exact intervals of the counts, from the saved runs. No training. |
| `test_hierarchical_rl.py` | Checks of the world, the options, ends and cuts, and the learners. Seconds. |

`*.stdout.txt` holds what the programs printed for us. `results/` keeps one entry per run, and `settings.json` the share of random choices
chosen for each arm. `data-provenance.md` says where the worlds come from and what had been seen before the final runs.
