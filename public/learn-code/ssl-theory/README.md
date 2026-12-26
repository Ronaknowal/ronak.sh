# Theoretical Foundations of SSL: programs

You need Python 3.10 or later and NumPy, nothing else. We used Python 3.12 and NumPy 2 with one thread. Put all files in one folder and run them there. Nothing is trained, except that `archipelago.py` lets plain gradient descent find three features for each of the twelve places.

| File | What it does | Time |
|---|---|---|
| `archipelago.py` | The found camera: shared information, readers, circles, slow questions, the promise, the pass, the stamp, few days, an encoder that is too weak, one label for each island with two sizes of the features | about a minute |
| `bell_test.py` | The bell test (SIGReg with the Epps-Pulley statistic, without the factor for the batch size), its value for simple clouds, and how often a batch is caught | 10 to 30 minutes |
| `two_rates.py` | North and height: agreement of the truth, the square and the fold; the fold without a jump | half a minute |
| `test_ssl_theory.py` | Tests: the promise in 3,000 random worlds, the sizes the loss gives its features, the pair table against simulated days, the fold against simulated photographs | about a minute |

The `.stdout.txt` files hold the printed output.

Four helpers are easy to use with a table of your own: `slow_questions(T)`, `loss_features(T, k)`, `promise(T, y, k)` and `left_over(features, y)`. `T` holds one row for each place: the shares of its partners. All places must be equally common, and the table must be symmetric; for the general case see the first test.
