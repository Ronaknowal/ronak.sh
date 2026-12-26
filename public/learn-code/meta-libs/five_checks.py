"""Five checks for a program that hands out an outer slope. None of them needs a known answer."""
import torch

state = lambda net: torch.cat([t.detach().double().flatten().clone() for t in [*net.parameters(), *net.buffers()]])


def five_checks(program, fresh, tasks, h=1e-5):
    """program(net, tasks) -> loss, slope, predictions. fresh() -> the same net again. Mean squared error, double precision."""
    net = fresh()
    before = state(net)
    loss, slope, guess = program(net, tasks)
    moved = (state(net) - before).abs().max().item()                         # did the call change the net?
    gap = lambda other: max(abs(other[0] - loss), (other[1] - slope).abs().max().item())
    twice = gap(program(net, tasks))                                         # ask twice
    order = gap(program(fresh(), tasks[::-1]))                               # turn the order round

    away = torch.randn(len(slope), generator=torch.Generator().manual_seed(9))
    away /= away.norm()

    def pushed(size):
        net = fresh()
        with torch.no_grad():
            torch.nn.utils.vector_to_parameters(torch.nn.utils.parameters_to_vector(net.parameters()) + size * away, net.parameters())
        return program(net, tasks)[0]
    push = (pushed(h) - pushed(-h)) / (2 * h) - (slope @ away).item()        # push the start

    shifted = lambda d: program(fresh(), [(x, y, bx, by + d) for x, y, bx, by in tasks])[0]
    shift = shifted(1) + shifted(-1) - 2 * loss                              # shift the judged answers: 2 is right

    others = tasks[1:] + tasks[:1]                                           # exchange the company of the first judged example
    mixed = [(x, y, torch.cat([bx[:1], ox[1:]]), torch.cat([by[:1], oy[1:]])) for (x, y, bx, by), (_, _, ox, oy) in zip(tasks, others)]
    company = max((a[0] - b[0]).abs().item() for a, b in zip(guess, program(fresh(), mixed)[2]))

    return {"push": abs(push) / (1 + slope.norm().item()), "twice": twice, "moved": moved, "order": order, "shift": shift, "company": company}


NOTICED = {name: (lambda v: abs(v) > 1e-6) for name in ("push", "twice", "moved", "order", "company")} | {"shift": lambda v: abs(v - 2) > 1e-6}
