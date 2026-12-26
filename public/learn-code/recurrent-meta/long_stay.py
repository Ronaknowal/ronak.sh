"""A stay of 100 meals: the share of meals eaten, exact, for rules that need no training."""
from cats import fish, greedy, one_line, plain, plan, ucb, value

print("rule                      fish cats  plain cats")
for name, rule in (("best plan", lambda f: plan(f, 100)), ("the one-line rule", lambda f: one_line), ("UCB, width 0.2", lambda f: ucb(0.2)),
                   ("UCB, width 0.3", lambda f: ucb(0.3)), ("greedy", lambda f: greedy)):
    print(f"{name:<26}" + "".join(f"{value(f, rule(f), 100) / 100:>9.4f}  " for f in (fish, plain)), flush=True)
