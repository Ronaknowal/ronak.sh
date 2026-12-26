"""One solution of the last practice task: a greedy list from a plain table, without any library."""

def greedy_list(table, size):
    chosen, lowest, steps = [], [float("inf")] * len(table), []
    for _ in range(size):
        value = {j: sum(min(a, row[j]) for a, row in zip(lowest, table)) / len(table) for j in range(len(table[0])) if j not in chosen}
        pick = min(value, key=value.get)
        chosen.append(pick)
        lowest = [min(a, row[pick]) for a, row in zip(lowest, table)]
        steps.append((pick, value[pick]))
    return steps

nursery = [[10, 14, 12], [30, 22, 27], [8, 9, 16]]
print("nursery:", [(f"plan {j + 1}", round(v, 2)) for j, v in greedy_list(nursery, 3)])
