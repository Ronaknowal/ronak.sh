# Where the numbers come from

**The world.** The potter's kiln is invented. No outside data are used. `kiln.py` holds every price and chance. `exact_law` lists all episodes up to 60 cracks; the chance of a longer one is below 1e-24.

**Exact numbers.** The outputs of `kiln.py` (except its last line), `backup_and_project.py` and `tail_choice.py` involve no learning. Rounds of backups are repeated until the stored law no longer moves.

**Experiments.** All ran in December 2026 with Python, NumPy and PyTorch on an ordinary processor, one thread.

| Output | Question | Runs | How the settings were chosen |
|---|---|---|---|
| `quantiles.txt` | Where do four atoms settle with all pairs, and rank by rank? | one run of 200,000 steps | steps that shrink; not tuned |
| `matched.txt` | Do C51 and Q-learning differ in a table? | 100 runs for each range | the same step size 0.1 and the same experience for both |
| `means.txt` | Which estimates a mean better, TD or 32 quantiles? | 500 for each row | nine step sizes for each method, compared on 200 other runs, for each row on its own |
| `climb.txt` | With one long tail, how far is the learned mean still below the true one, and how large is the error? | 300 | step size 0.5, the best one in the row of 1,000 updates |
| `four_heads.txt` | How close does each head come to the exact law? | 10 seeds for each head | one step size for all, taken from trials on another small world; not tuned here |

**Scores.** `means.txt` gives the median absolute error. A squared error would be decided by a few extreme runs where the sales have heavy tails. The interval is a bootstrap over the 500 runs. An interval that contains 0 is not settled.

**Changes made after results were seen.**
- An earlier trial of the mean experiment scored the root of the mean squared error, with a tail of infinite variance only. There the quantiles were far ahead. We changed the score to the median absolute error and used tails with a standard deviation of 5. The lead was then mostly gone. After seeing that, we added the infinite-variance tail back ("very heavy tails") under the new score, where the quantiles lead again. The page reports all five sales.
- An earlier plan trained the networks on another world. It was replaced by the kiln, whose exact law is known.

**What the network experiment does not show.** It does not rank the heads. Each has its own best step size, and the world has two states.
