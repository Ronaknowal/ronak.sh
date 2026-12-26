"""The jam kitchen with torch.func: slopes are functions, and the start is an argument."""
import time
begin = time.perf_counter()
import torch
from torch.func import functional_call, grad, vmap
from programs import kitchen

net, farms = kitchen()
trial_x, trial_y, big_x, big_y = (torch.stack(part) for part in zip(*farms))     # [farm, example, 1]
wall = {name: p.detach().clone() for name, p in net.named_parameters()}


def miss(w, x, y):
    return ((functional_call(net, w, (x,)) - y) ** 2).mean() / 2


def one_farm(w, x, y, bx, by):
    slope = grad(miss)(w, x, y)
    return miss({name: w[name] - 0.1 * slope[name] for name in w}, bx, by)


def outer_loss(w, farm=one_farm):
    return vmap(farm, in_dims=(None, 0, 0, 0, 0))(w, trial_x, trial_y, big_x, big_y).mean()


print(f"right                                      {grad(outer_loss)(wall)['weight'].item():+.4f}")

if __name__ == "__main__":
    loop = lambda farm: lambda w: sum(farm(w, *data) for data in farms) / len(farms)

    def through_autograd(w, x, y, bx, by):
        slope, = torch.autograd.grad(miss(w, x, y), [w["weight"]], retain_graph=True)
        return miss({"weight": w["weight"] - 0.1 * slope}, bx, by)

    def without_record(w, x, y, bx, by):
        with torch.no_grad(): slope = grad(miss)(w, x, y)
        return miss({"weight": w["weight"] - 0.1 * slope["weight"]}, bx, by)

    def cut(w, x, y, bx, by):
        return miss({"weight": w["weight"] - 0.1 * grad(miss)(w, x, y)["weight"].detach()}, bx, by)

    def plain_call(w, x, y, bx, by):
        slope = grad(lambda w: ((net(x) - y) ** 2).mean() / 2)(w)                # net(x) never looks at w
        return miss({"weight": w["weight"] - 0.1 * slope["weight"]}, bx, by)

    def overwrite(w, x, y, bx, by):
        w["weight"] -= 0.1 * grad(miss)(w, x, y)["weight"]
        return miss(w, bx, by)

    def overwrite_data(w, x, y, bx, by):
        w["weight"].data -= 0.1 * grad(miss)(w, x, y)["weight"]
        return miss(w, bx, by)

    for name, farm in (("torch.autograd.grad for the inner slope", through_autograd), ("no_grad around the inner slope", without_record), (".detach() on the inner slope", cut),
                       ("net(x) in place of functional_call", plain_call), ("w -= step", overwrite), ("w.data -= step", overwrite_data)):
        w = {"weight": wall["weight"].clone()}
        try: answer = f"{grad(loop(farm))(w)['weight'].item():+.4f}"
        except Exception as error: answer = f"refused: {type(error).__name__}: {str(error).splitlines()[0][:110]}"
        print(f"{name:42s} {answer}   wall afterwards {w['weight'].item():.2f}")
    norm = torch.nn.BatchNorm1d(1)
    x = torch.randn(2, 4, 1)
    p, b = dict(norm.named_parameters()), {k: v.clone() for k, v in norm.named_buffers()}
    for name, act in (("averages, plain call with one dictionary", lambda: [functional_call(norm, {**p, **b}, (x[i],)) for i in (0, 1)] and f"silent, batches counted {b['num_batches_tracked'].item()}"),
                      ("averages under vmap", lambda: vmap(lambda x: functional_call(norm, {**p, **b}, (x,)))(x)),
                      ("dropout under vmap", lambda: vmap(torch.nn.Dropout(0.2))(x))):
        try: answer = act()
        except Exception as error: answer = f"refused: {type(error).__name__}: {str(error).splitlines()[0][:110]}"
        print(f"{name:42s} {answer}")
    print(f"seconds {time.perf_counter() - begin:.1f}")
