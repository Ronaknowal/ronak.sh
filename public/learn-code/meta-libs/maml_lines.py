"""One outer step of MAML in a dozen lines, tried on a jam recipe whose answer is known by hand."""
import torch
torch.set_default_dtype(torch.float64)


def outer_loss(theta, tasks, predict, miss, alpha, steps=1):
    """theta: list of tensors. tasks: (trial x, trial y, judged x, judged y). Returns the mean loss after adapting."""
    total = 0
    for trial_x, trial_y, big_x, big_y in tasks:
        w = theta                                                                   # link 3: every task starts afresh
        for _ in range(steps):
            loss = miss(predict(w, trial_x), trial_y)
            slope = torch.autograd.grad(loss, w, create_graph=True)                 # link 1: the slope is recorded
            w = [p - alpha * g for p, g in zip(w, slope)]                           # link 2: new numbers, no overwriting
        total = total + miss(predict(w, big_x), big_y) / len(tasks)
    return total


if __name__ == "__main__":
    number = lambda value: torch.tensor(float(value))
    # sour farm: trial pot 2 kg, big pot 2 kg, needs 8 per kilo; sweet farm: 1 kg, 2 kg, needs 5 per kilo
    farms = [tuple(map(number, farm)) for farm in ((2, 16, 2, 16), (1, 5, 2, 10))]
    wall = [torch.tensor(6.0, requires_grad=True)]
    loss = outer_loss(wall, farms, lambda w, kilos: w[0] * kilos, lambda sugar, needed: (sugar - needed) ** 2 / 2, alpha=0.1)
    slope, = torch.autograd.grad(loss, wall)
    print(f"miss after the correction {loss.item():.4f}, slope at the wall {slope.item():+.4f}")
