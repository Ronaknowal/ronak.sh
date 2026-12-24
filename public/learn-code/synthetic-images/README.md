# Programs for "Synthetic Data Generation for Training"

Python 3.11 or later with numpy, Pillow, scikit-learn and torch. `optdigits.tra` and `optdigits.tes` are read from this
folder or from `../image-classification`; both are in the UCI archive "Optical Recognition of Handwritten Digits".

| Program | What it does | Time on an ordinary processor |
| --- | --- | --- |
| `scene.py` | renders a small table with its object map, depth map and boxes | seconds |
| `draw.py` | strokes to ink to 8 x 8 counts; run alone it prints one digit | seconds |
| `real.py` | splits the real digits: looked at, development, few, rest | seconds |
| `share.py` | the hand calculation of the best share, with a simulation | seconds |
| `mix.py` | one small network on a chosen mixture | one to two minutes |
| `gap.py ranges`, `gap.py apart` | widths of the ranges; telling drawn from real | a few minutes |
| `floors.py choose`, `floors.py result` | nearest neighbour, no training | under a minute |
| `study.py quick` | a short run of two arms | about a minute, drawing included |
| `study.py choose`, then `study.py result` | the whole comparison | needs a graphics card |
| `report.py choices`, `report.py result`, `report.py blocks` | every table, from the saved answers | seconds |

`test-plan.md` was written before the first training; a dated correction stands at its end. `chosen.json`, `floor.json`, `answers.npz` and `floors.npz` hold what the runs
chose and every single answer, so `report.py` works without training anything. Runs of `study.py` and `floors.py` are written to `runs/`;
`report.py` prefers that folder when it holds a finished result.
