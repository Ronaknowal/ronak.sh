# About the numbers of the partial observability lesson

No data set is used. The two bridges, the lamp, the mushroom cellar valve and the lift are small models with
rules written for teaching. Their chances and rewards are invented. No real log with known hidden states
and an open licence was at hand, and none was needed for exact answers.

**The two bridges.** The structure (pay for an uncertain look, then make one risky choice) follows the
tiger problem of Kaelbling, Littman and Cassandra, *Planning and Acting in Partially Observable Stochastic
Domains* (1998), section 5.1. The numbers are different, the hidden state can change, a look can show
nothing, and there are at most eight looks.

**Exact values.** All returns in the lesson are sums over the 9,840 possible strings of readings, not
averages of simulated episodes. `test_pomdp.py` compares some of them with simulations.

**The recurrent runs.** 30 runs: three arms, seeds 2000 to 2009. Number of steps, step size, network size
and the limit that counts as a failure were fixed before these runs, on other seeds. The arm
"short-road-first" was added after direct training on the long road got stuck in five of six trial runs, and
after a first remedy, starting the network with a leaning towards waiting, got stuck in six of six.
The step size of the direct arm was not tuned further. Training uses the chances of the world to compute
the expected return; the policy sees observations only.
