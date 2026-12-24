# Segmentation from a prompt: programs

Run every program from this folder with Python 3.12. Keep the files together: they import one another.

| File | What it does | Needs | Time |
| --- | --- | --- | --- |
| `meanings.py` | the small cup: what one answer can reach when several masks are right | NumPy | seconds |
| `click_tool.py` | solution of practice 7: a click tool that refuses bad requests | NumPy, OpenCV | seconds |
| `cups.py` | draws the tables and lists the valid masks of a click | NumPy, OpenCV | seconds |
| `simple.py` | region growing, discs, boxes and GrabCut; chooses their settings, writes `simple-settings.json` | | minutes |
| `promptable.py` | the small promptable network and its training: `python promptable.py three 1` | PyTorch, a graphics card | minutes |
| `score.py` | one click with several right answers: `settings` on validation, then `test` | trained networks, `simple-settings.json` | minutes |
| `own_scores.py` | what the own scores say | `scores-test.json` | seconds |
| `other_wishes.py` | the same answers when 70% want the whole object | `scores-test.json` | seconds |
| `more_prompts.py` | a box, and correction clicks | trained networks | minutes |
| `label.py` | a grid of clicks with filters, without a person | `three-1.pt` | minutes |
| `follow.py` | follows a cup through clips by reading a memory; nothing is trained | PyTorch | minutes |
| `use_sam2.py` | the calls for SAM 2 with the package transformers. NOT RUN: no weights were available | weights from the makers | |

The order for the tables of the lesson:

    python simple.py
    python promptable.py one 1        (and one 2, one 3, three 1, three 2, three 3)
    python score.py settings one-1.pt one-2.pt one-3.pt three-1.pt three-2.pt three-3.pt
    python score.py test     one-1.pt one-2.pt one-3.pt three-1.pt three-2.pt three-3.pt
    python own_scores.py
    python other_wishes.py
    python more_prompts.py one-1.pt three-1.pt one-2.pt three-2.pt one-3.pt three-3.pt
    python label.py three-1.pt
    python follow.py tune 61 8
    python follow.py test 71 25

Each `*.stdout.txt` file holds the output of one run. Of the six trainings two are saved; `scores-test.json`, `chosen.json`,
`simple-settings.json` and `follow-settings.json` are what the programs wrote.
Only in `scores-test.json` the numbers were rounded to four digits to save space; the program writes a larger file. A trial training with more steps was stopped because
it was too slow. Nothing had been scored, and the number of steps was then lowered for both kinds of network. The trainings used a graphics card, so digits can differ on
another machine. Packages used: NumPy 2.4, OpenCV 5.0, PyTorch 2.6, torchvision 0.21. About the pictures: `data-provenance.md`.
