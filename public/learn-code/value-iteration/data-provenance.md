# About the numbers of this lesson

No data set is used. All worlds are small models with rules written for teaching. The rewards and
chances were chosen, not measured.

- **Courier grid.** Taken unchanged from the lesson on MDPs; its folder names the source of the map.
- **Cash or contract.** The structure follows a three-state example of Littman, Dean and Kaelbling
  (1995), figure 2: one action pays now, the other pays a little for ever. The numbers are ours.
- **Three jobs, field and market, stay or leave, fishing boat, machine.** Invented for this lesson.
- **Three shops.** Found by a random search over small worlds with whole-number rewards, looking for
  a loop caused by rounding.
- **Random worlds for the bounds.** 400 worlds with seeded random chances and rewards.
- **Tank and random worlds of section 8.** 1,600 states, 2 actions, 4 next states. The tank was built
  so that a solve is cheap, after two earlier trial worlds in which policy iteration never did the
  least work. Trial runs had shown the overall picture before the plan was fixed. Seeds 101 to 110
  were fixed before they were run. The plan was changed twice before these runs: each method was timed
  three times instead of once, and each solve is counted straight after it, with the clock stopped,
  to save memory.

The `work-*.json` files are the raw results of section 8. They show what happens in four worlds of
one size, not in general.
