# About the numbers of this lesson

No data set is used. Every number comes from the programs in this folder.

**The dock** is our own small world, with rules and pay written for teaching. It is close in spirit
to the examples of Pardo, Tavakoli, Levdik and Kormushev, *Time Limits in Reinforcement Learning*
(arXiv 1712.00378). Its values are solved exactly.

**CartPole, Pendulum and Mountain Car** are our own programs. They use the equations, constants,
starts and limits in Gymnasium's documentation and source, read on 24 December 2026. The library
was not run, so these are not results on "CartPole-v1", "Pendulum-v1" or "MountainCar-v0". In
`tasks.py` the pendulum has three torques instead of a continuous one, and all three are cut into
table cells. The 162 cells of CartPole follow the style of Barto, Sutton and Anderson (1983).

**The courier grid** follows the 4 x 3 world of Russell and Norvig, *Artificial Intelligence: A
Modern Approach*, with other rewards.

**The study.** 200 final runs for every learner, task, limit and constant, on seeds that were not
used for tuning. The six step sizes 0.05, 0.1, 0.3, 0.5, 0.7 and 0.9 were compared with 30 runs each.
Pilot runs on all four tasks had been seen before the settings were fixed. The training limit of 50
on CartPole was chosen because a pilot showed a difference there. The scores of
CartPole at limit 50 and of Pendulum were already known when it was decided to run only the other
three comparisons. The first plan had four step sizes;
the grid of six was fixed before the final runs.
The lesson mentions 30 extra runs with a step size of 1.0 (Pendulum, constant 5). An independent
reviewer made them; their scores are not in this folder.

These results describe tabular Q-learning on four small tasks. They say nothing about neural networks.
