# About the data of this lesson

The slot board, Alma, Bruno and the hunch are invented. All positions come from the rules in `slot_board.py`, and every true result is computed backwards
from the ends of the game. No game of Go, chess, shogi or Atari was played here, and no AlphaZero or MuZero was trained. Results of those systems are
quoted from the papers named in the lesson. The three moves with values 0, 0, 1 and chances 0.5, 0.3, 0.2 follow an example of Danihelka and others (2022).

## What had been seen before the final runs of the five learners

- **First trials** with an older program, seeds 100 to 105 and 900 to 902. They shaped the learners: random openings, the width of the network, 150 rounds.
  They already suggested that learner A does better than B and E, and that E is weak away from the empty board.
- **One timing run** of each learner, 30 rounds, seed 90. After it the games of D went from 512 to 320 a round, so that D asks its network about as often
  as A. In the final runs D asked 22% more often.
- **Step sizes.** 0.0003, 0.001, 0.003, 0.01, 0.03 for A, B, D and E on seeds 200 and 201, 40 runs, all in `tune/`. Rule: the lowest mean result lost after
  two discs; if equal, the higher share of right choices. E-all was not tuned. It takes the step size of E.
- **Fixed before the final runs:** the learners, seeds 1000 to 1009, the last check as the result, both measures, the mark for success, the four
  comparisons, and a sentence for each possible outcome. One planned sentence said that A costs about four times the network answers of B. It is 2.3 times.

## Reading the numbers

A run is one training from new starting weights. The intervals come from drawing runs again 10,000 times. They describe the luck of training, not other
boards, other networks or other settings. The step sizes rest on two runs each.
