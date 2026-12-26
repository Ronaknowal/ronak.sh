# Meta-Train / Meta-Test Split: programs

You need Python 3.10 or later with NumPy. `encoder.py` also needs PyTorch, and the last line of `split.py` scikit-learn. We used Python 3.12. Put all files in one folder, keep the folder `runs`, and run them there.

| File | What it does | Time |
|---|---|---|
| `two_numbers.py` | The ruler learned from Ann and Bo, by hand | under a second |
| `split.py` | Splits an archive by sign, script and writer, refuses overlaps, counts unused drawings; the same with scikit-learn | a second |
| `overlaps.py` | One exam, six past sets, two sizes, eight ridges. `python overlaps.py 300 301` scores two worlds | three minutes for each world |
| `dials.py` | Past writers and past scripts from 2 to 20, the exam held fixed; ruled paper | three minutes for each world |
| `choose.py` | 36 settings, three ways to choose one; what the group for choosing costs | four to five minutes for each world; one minute with `--exam-only` |
| `people.py` | Twenty past writers with only two drawings of each sign: does the number of people count, or of drawings? | seconds for each world |
| `encoder.py` | The order of three past sets with a small network | about a minute and a half for each world on a graphics card |
| `audit.py` | Looks for shared units and near copies in two sets of drawings | seconds |
| `test_meta_split.py` | Tests | half a minute |

Shared with other lessons and copied unchanged: `glyphs.py` (the drawings), `rivals.py` (centred pixels, stroke directions), `exact.py` (the mean over every 1-shot card), `linear_map.py` (the learned ruler), `net.py` (the small encoder), with `test_glyphs.py`, `test_linear_map.py` and `reference.npz`.

The folder `runs` holds the result of every world on the page. The `.stdout.txt` files hold printed output. Another version of PyTorch, or another processor, can change the network's runs slightly.
