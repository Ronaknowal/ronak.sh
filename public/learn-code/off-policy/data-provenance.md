# About the data of the off-policy lesson

All data are made by the programs in this folder. No real pump and no real log is involved.

**Why invented.** To judge an estimator we must know the right answer. For the pump it can be computed exactly
(6.41 for the new policy, 3.875 for the policy that made the log). A public multi-step log rarely comes with the
true value of a policy that was never run.

**Pump, three mornings.** Two states, two actions, rewards +4, -1, +1, -1. The rewards, the wear chance of one half
and both policies were chosen so that the numbers stay small and the two policies differ clearly. Several settings were
tried while the lesson was designed, and this one was picked for its simple numbers.

**Pump until failure.** It survives a day of running with chance 0.8. The idea of such an example is well known; a similar
one is example 5.5 in Sutton and Barto, *Reinforcement Learning: An Introduction*, second edition (2020 printing).

**Random numbers.** The seeds are written in the programs. The settings had been tried with other seeds before
(0 and 7). The sizes of the logs and the number of repeats were fixed before the printed runs.
In `off_policy_estimators.py` the logs of different sizes are cut from the same 400,000 episodes, so the three
tables are not independent of each other. Logs within one table share no episode.

**What these data cannot show.** The chances of the log's policy are known exactly, the state is fully recorded, and
episodes are short. Real logs are usually worse in all three ways.
