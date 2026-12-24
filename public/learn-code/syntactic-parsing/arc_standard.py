"""Build a dependency tree left to right with a stack and a buffer (arc-standard)."""
from itertools import product

from trees import has_crossing, is_one_root_tree


def allowed(stack, buffer):
    actions = ["Shift"] if buffer else []
    if len(stack) > 2:                       # ROOT may never become a dependent
        actions.append("Left-Arc")
    if len(stack) > 2 or (len(stack) == 2 and not buffer):
        actions.append("Right-Arc")          # ROOT takes its one dependent last
    return actions


def apply(action, stack, buffer, heads):
    if action == "Shift":
        stack.append(buffer.pop(0))
        return None
    if action == "Left-Arc":                 # top is the head of the word below it
        dependent = stack.pop(-2)
        head = stack[-1]
    else:                                    # the word below is the head of the top
        dependent = stack.pop()
        head = stack[-1]
    heads[dependent - 1] = head
    return head, dependent


def teach(gold):
    """Turn a gold tree into the actions that build it. Returns (actions, heads built)."""
    n = len(gold)
    stack, buffer, heads, actions = [0], list(range(1, n + 1)), [None] * n, []
    while buffer or len(stack) > 1:
        action = "Shift"
        if len(stack) > 1:
            top, below = stack[-1], stack[-2]
            waiting = any(gold[d - 1] == top and heads[d - 1] is None for d in range(1, n + 1))
            if below and gold[below - 1] == top:
                action = "Left-Arc"
            elif gold[top - 1] == below and not waiting:
                action = "Right-Arc"
        if action not in allowed(stack, buffer):
            return actions, None             # no action builds this tree
        apply(action, stack, buffer, heads)
        actions.append(action)
    return actions, heads


def show(words, actions):
    name = ["ROOT"] + words
    stack, buffer, heads = [0], list(range(1, len(words) + 1)), [None] * len(words)
    for step, action in enumerate(actions, 1):
        before = f"[{' '.join(name[i] for i in stack)}]", f"[{' '.join(name[i] for i in buffer)}]"
        arc = apply(action, stack, buffer, heads)
        print(f"{step:2} {before[0]:35} {before[1]:42} {action:10}", f"{name[arc[0]]} -> {name[arc[1]]}" if arc else "")


if __name__ == "__main__":
    sentence = "Mia spotted the otter with binoculars".split()
    print("Mia used the binoculars")
    show(sentence, teach([2, 0, 4, 2, 6, 2])[0])
    print("\nThe otter has the binoculars")
    show(sentence, teach([2, 0, 4, 2, 6, 4])[0])
    print("\nwords  one-root trees  without crossing arcs  rebuilt by the actions")
    for n in range(1, 6):
        trees = [list(h) for h in product(range(n + 1), repeat=n) if is_one_root_tree(list(h))]
        flat = [h for h in trees if not has_crossing(h)]
        rebuilt = [h for h in trees if teach(h)[1] == h]
        assert rebuilt == flat
        print(f"{n:5} {len(trees):15} {len(flat):22} {len(rebuilt):23}")
