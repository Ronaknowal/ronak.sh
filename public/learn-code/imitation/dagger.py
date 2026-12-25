"""DAgger: the copy walks, the porter names the right move at every place it reaches, and all notes are kept."""
import numpy as np
from clone import clone
from mountain_path import NAMES, MountainPath, best, outcome, walk


def gather(world, porter, rule, budgets, seed, method, first=None):
    """Spend labels one step at a time and test the copy at every budget.

    method 'clone': the porter walks. method 'dagger': the porter walks first, then the copy does.
    first: notes to begin with (then the copy walks from the beginning).
    Each result: chance of the hut, own steps, own walks, own falls, the porter's falls, noted places.
    """
    rng = np.random.default_rng(seed)
    right = porter.argmax(1)
    notes = list(first or [])
    porter_walks = method == "clone" or not notes
    own_steps = own_walks = own_falls = porter_falls = 0
    results = {}
    while len(results) < len(budgets):
        steps, end, _ = walk(world, porter if porter_walks else clone(world, notes, rule), rng)
        own_walks += not porter_walks
        for i, (s, _) in enumerate(steps):
            notes.append((s, right[s]))                     # the label is the porter's move, not the copy's
            own_steps += not porter_walks
            if i == len(steps) - 1 and end == 1:
                own_falls += not porter_walks
                porter_falls += porter_walks
            if len(notes) in budgets:
                results[len(notes)] = (outcome(world, clone(world, notes, rule))[0], own_steps, own_walks,
                                       own_falls, porter_falls, len({p for p, _ in notes}))
                if len(results) == len(budgets):
                    break
        porter_walks = method == "clone"
    return results


if __name__ == "__main__":
    world = MountainPath()
    porter = best(world)[2]
    rng = np.random.default_rng(11)
    right, notes = porter.argmax(1), []
    print("walk  who     steps  end      labels  places  commonest  hut")
    for k in range(8):
        steps, end, _ = walk(world, porter if k == 0 else clone(world, notes, "commonest"), rng)
        notes += [(s, right[s]) for s, _ in steps]
        pi = clone(world, notes, "commonest")
        print(f"{k + 1:4}  {'porter' if k == 0 else 'copy':6}  {len(steps):5}  {['hut', 'ravine', 'cut'][end]:7}  {len(notes):6}  {len({s for s, _ in notes}):6}  {NAMES[np.bincount([a for _, a in notes], minlength=4).argmax()]:9}  {outcome(world, pi)[0]:.3f}")
