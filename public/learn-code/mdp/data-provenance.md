# About the numbers of the MDP lesson

No data set is used. Both worlds are small models with rules written for teaching.

**The courier's battery.** Two states, two actions. The rewards and chances are invented; they were
not measured on any vehicle. The idea of a battery that a robot can use up or recharge follows the
recycling robot of Sutton and Barto, *Reinforcement Learning: An Introduction*, second edition,
example 3.3. The actions and numbers are different. The chance that an easy hour recharges a low
battery is 0.4 because the lesson needs a world in which the discount decides: with 0.4, always
rushing and always riding easy on a charged battery are equal at a discount of 20/23, and each is
ahead on one side of it.

**The courier grid.** The map, the wall and the slips of 0.8, 0.1 and 0.1 follow the 4 x 3 world of
Russell and Norvig, *Artificial Intelligence: A Modern Approach*. The rewards (+10, -10 and -1 per
move) and the start are used here with a discount of 0.9.

All values are solved exactly, up to rounding. The simulations only check them.
These results say nothing about how a learning program would do: every program here is given the
chances and rewards in full.
