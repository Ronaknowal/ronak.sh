"""One Decision Transformer from start to end: notebook, tokens, training, acting. About 20 seconds of processor time."""
import torch
from networks import DecisionTransformer, act, make_notebook, tensors, train
from street import *

SEED, UPDATES, LR = 1, 1200, 3e-4      # step size and length as chosen by compare.py
book = make_notebook("steady-whole", 300, SEED)
torch.manual_seed(SEED)
network = DecisionTransformer(with_number=True)
print("parameters", sum(p.numel() for p in network.parameters()), "| tokens per evening", 3 * HALF_HOURS)

train(network, book, SEED, LR, UPDATES, at={u: lambda net, u=u: print("update", u, "done") for u in (UPDATES,)})

asks = [9, 12, 18, 21, 60]
received, _, ask, place, action, coins = act(network, asks, "steady-whole")
for a, r in zip(asks, received):
    print(f"asked {a:2d}, received {r:.0f}")

row = asks.index(21)
with torch.no_grad():
    chances = network(*(torch.as_tensor(x[row:row + 1]) for x in (ask, place, action, 0 * place))).softmax(-1)[0]
print("\nasked 21: half-hour, number, place, chances of play / rest / back / on, action, coins")
for t in range(HALF_HOURS):
    print(t, f"{ask[row, t]:3.0f}", f"{PLACES[place[row, t]]:8s}", " ".join(f"{p:.2f}" for p in chances[t]), f"{ACTIONS[action[row, t]]:5s}", int(coins[row, t]))
