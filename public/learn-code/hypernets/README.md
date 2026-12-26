# Meta-Networks and Hypernetworks: programs

You need Python 3.10 or later with NumPy. We used Python 3.12 and NumPy 2.4 on one thread of a processor; no graphics card. Put all files in one folder, make a folder `runs` beside them, and run them there.

| File | What it does | Time on our machine |
|---|---|---|
| `hand.py` | The numbers of the lesson that need no training: four cases, bends against a product, far slopes, a scale that mixes, two steps through a written weight, counts | a second |
| `start_size.py` | How large a written network answers before training, for three starts | ten seconds |
| `rivals.py` | Someone who knows the ink curve, and a polynomial for someone who does not | under a minute |
| `train.py` | Trains one way of telling a network about its paper: `python train.py bleed tables --size 18 --step 0.04 --steps 1500 --seeds 0-9` | 5 to 30 seconds |
| `settings.py` | Tries splits, depths and step sizes on shops 200 to 202 | minutes |
| `finals.py` | The runs of the tables: `bleed`, `odd`, `long bleed joined,tables`, `few-settings`, `few`, `small`, `starts` | up to two minutes each |
| `strip.py` | No data sheet, only 16 printed patches: `settings`, `final`, `rivals` | up to two minutes each |
| `first_table.py` | Solution of the coding practice | a second |
| `shop.py`, `nets.py` | The print shop; the small networks with their slopes written out by hand | (imported) |
| `test_hypernets.py` | Tests: slopes against differences, one shop alone and in a stack, products against a straight writer | six seconds |

`runs` holds one line for every training, also for the settings that were not chosen. `results.json` holds the tables: mean, 95% t interval and every shop. Files ending in `.stdout.txt` hold what the programs printed.

Ways of telling: `joined` (paper beside the colour), `products` (also colour times paper), `curves` (Legendre polynomials of the paper's numbers and colour times each), `shifts`, `scales` (scales and shifts), `first` (first table and its shifts) and `tables` (all tables and shifts). An error of 1 means: as good as the best rule that ignores the paper.
