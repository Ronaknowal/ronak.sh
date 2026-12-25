# Learning to see: programs

You need Python 3.10 or later, NumPy and PyTorch (we used Python 3.12, NumPy 2.4 and PyTorch 2.6 on a processor). Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `pond.py` | The pond, its picture, and the exact value of every button | seconds |
| `changes.py` | Shift, mirror and other changes: which values stay true | seconds |
| `views.py` | The average over views, for four buttons that are equally good | seconds |
| `keeps.py` | The matching task by hand, and what it pays for | seconds |
| `memory_table.py` | Q-learning in a table with one row for each picture | seconds |
| `pixel_dqn.py` | The learners, many runs side by side; alone it trains three of them for one seed | half a minute |
| `compare.py` | One arm of a comparison, for example `python compare.py tune stored shift` | 10 seconds to 2 minutes for each arm |
| `report.py` | The results of section 7 from the folder `runs`; `python report.py tune` shows how the settings were chosen | seconds |
| `loss_sizes.py` | How large the matching loss is beside the value loss, two runs | half a minute |
| `test_pond.py` | Tests of the world, the changes and the learners: `python test_pond.py` | under a minute |

The `.stdout.txt` files hold the printed output (`report-tune` is `python report.py tune`). The folder `runs` holds the result of every run, so you can compute other summaries without training again.

To make everything again: for each arm first `tune`, then `more`, then `final` (`after` for the small weight of the matching task and the shift beside it); first the set `stored`, then `swap`, which needs the encoders that `stored` saves in the folder `encoders`. All of it takes about half an hour. A run repeated alone, or beside other runs, can differ a little from the saved one through rounding.
