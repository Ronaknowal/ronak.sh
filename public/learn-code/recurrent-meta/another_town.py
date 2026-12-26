from cats import from_list, one_line, plan, value

town = from_list([[0.6, 0.95], [0.6, 0.30]], [1 / 3, 2 / 3])
strict = lambda a, b, c, d, t: d == 0          # fish until the first refusal
for name, rule in (("best plan", plan(town)), ("the note", one_line), ("until refused", strict)):
    print(f"{name:<15}{value(town, rule):.3f}")
