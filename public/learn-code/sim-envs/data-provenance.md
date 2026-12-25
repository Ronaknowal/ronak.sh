# About the numbers

There is no outside data. Paddle ball is a world we made up, and every number comes from the programs in this folder.

- **Machine:** laptop with an Intel Core i7-10750H (6 cores), 16 GB of memory and an NVIDIA GeForce RTX 2060; Windows 11, Python 3.12.8, NumPy 2.4.4, JAX 0.7.2 (processor only), PyTorch 2.6.0 with CUDA 12.4.
- **Random numbers:** tuning uses seeds 100 to 119. The 400 starting heights for the final scores come from seed 2026. A first trial used seeds 0 to 5 and other starting heights; its results are not reported.
- **What changed after the trial:** the damping of the soft contact. The usual formula left the ball with slightly more energy than we asked for, so `paddle_ball.py` finds the damping by measuring a slow-motion bounce.
- **What changed after the final runs:** only the summary. We first used the median of the 20 tuning seeds and then the interquartile mean, called the middle mean on the page, in `tuned_in_simulation.py` and `clocks.py`. The runs were not repeated, and the conclusions are the same with both, except that the smallest loss (speed corrected every 2 ms) is 0.005 with medians and its interval reaches zero.
- **`two_checks.py`** is an extra check of the cause named in section 6. It uses 100 starting heights from seed 7 and the random settings of tuning seeds 100 to 104.
- **`tuned_in_simulation.csv`:** one row for each simulator and tuning seed: the three numbers chosen, the score in the simulator used for tuning, the score in the exact world, and the distance travelled by the paddle in 10 s in both.
- **`clocks.csv`:** one row for each control interval, one column for each tuning seed.
- **Timings** depend on the machine and on what else it is doing. Other programs were running during ours; the outputs show the slowest and fastest of seven repeats.
