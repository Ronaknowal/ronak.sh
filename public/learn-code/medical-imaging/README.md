# Medical imaging: programs

Run every program from this folder with Python 3.12. Keep the files together: they import one another.
Every patient here is drawn by `drawn_chest.py`. Nothing in this folder is a scan of a person, and no result says anything about patients.

| File | What it does | Time |
| --- | --- | --- |
| `hu_window.py` | stored numbers to Hounsfield units, grey values and millilitres | seconds |
| `pooled_auc.py` | a program that only recognises the hospital, scored over two hospitals together | seconds |
| `marks.py` | bright parts to marks, marks to scores per nodule, scan and patient; run alone, a case small enough to check by hand | seconds |
| `drawn_chest.py` | draws a chest with vessels and nodules and "scans" it; run alone, prints one drawn patient | seconds |
| `giveaways.py` | can something simple tell patients with a nodule from those without? 400 patients | minutes |
| `prepare.py <folder> <group>` | draws and stores the patients of a group: `train1`, `train2`, `train3`, `validation`, `test` | minutes |
| `rule.py` | the 3D rule and the one-slice rule; imported by the others | |
| `network.py <folder> <set> <rate>` | trains the network on one training set | minutes, on a graphics card |
| `choose.py <folder>` | settings, the score of a mark and the limits, from training and validation patients; warns if too many marks share one score; writes `choices.json` | minutes |
| `scanners.py` | scanner A, scanner B and one difference at a time; imported by the others | |
| `final.py <folder> <condition> ...` | runs all methods on the test patients; `final.py <folder> join <output>` collects every mark in one file | minutes |
| `report.py results` | all tables of the lesson from `results/test-marks.json`, which is included | seconds |
| `score_check.py <folder>` | how many small nodules the network loses with each score of a mark; written after the test | minutes |
| `noise_check.py` | which setting of a rule fails in noisy scans; 12 validation patients | half a minute |
| `pictures.py <folder> <output> <patient> <slice> ...` | slices of one drawn test patient as pictures | seconds |

The whole run, with a folder `run` for the data (about 600 MB):

    for g in train1 train2 train3 validation; do python prepare.py run $g; done
    python network.py run 1 0.001
    python network.py run 1 0.003
    python choose.py run                 # prints both rates on validation, then stops until all three networks are there
    python network.py run 2 <better rate>
    python network.py run 3 <better rate>
    python choose.py run
    for i in 0 50 100 150; do python prepare.py run test $i $((i + 50)); done
    python final.py run A "number scale" pixels thickness noise "B unread" "B numbers only" "B read"
    python final.py run join results
    python report.py results

Everything also runs without a graphics card, only slower. The trained weights are not included. The last digits can differ on another
machine. Packages used: NumPy 2.4, SciPy, PyTorch 2.6.

Each `*.stdout.txt` file holds the complete output of one run.
