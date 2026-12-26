# Meta-Learning Problem Formulation: programs

You need Python 3.10 or later with NumPy; `beyond_a_line.py` also needs PyTorch and SciPy, `sea.py` needs SciPy, `library_routes.py` needs statsmodels. We used Python 3.12, NumPy 2.4, SciPy 1.16, PyTorch 2.6 and statsmodels 0.14.6 on a processor. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `walkers.py` | The family of walkers, the exact errors, one outer step by hand | seconds |
| `two_loops.py` | Learns start and trust from 1,000 past people, 20 runs, scored on later walks and on the same walks | 15 seconds |
| `how_many_tasks.py` | 4,000 sets of past people for each size from 3 to 1,000 | 5 seconds |
| `whose_walk.py` | The comparison of pace and stride | seconds |
| `beyond_a_line.py` | Half the people are runners: a line, a small recurrent network, looking up similar past people. `python beyond_a_line.py runners 1000` makes 20 runs side by side; `report` reads the saved runs | 20 seconds to 2 minutes for each call |
| `sea.py` | Sea temperatures, a year as a task; reads `nino12.csv` | seconds |
| `library_routes.py` | The same start and trust from `numpy.polyfit` and from a random-offset model | seconds |
| `test_meta_problem.py` | Tests: formulas against simulation, slopes against automatic differentiation, no leaks between support and query | half a minute |

The `.stdout.txt` files hold the printed output. The folder `runs` holds the result of every run of `beyond_a_line.py`, so other summaries need no new training. Another version of PyTorch can change the network's runs slightly.
