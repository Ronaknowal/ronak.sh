"""Two towns, one network each, about a minute on a processor. Nobody asks either of them to use the list."""
import torch
import torch.nn.functional as F
from net import L, cut, forward, start
from town import Towns

torch.set_num_threads(1)
towns = [dict(p=0.5, C=C, c=0.0, a=0.0, seed=1) for C in (1024, 16384)]
nights = Towns(towns, "cpu")
weights = start([1, 1], "cpu").requires_grad_()                    # the same first weights for both
optimiser = torch.optim.Adam([weights], lr=0.003, betas=(0.9, 0.99))

for step in range(601):
    if step % 200 == 0:
        with torch.no_grad():
            right = {}
            for test, (faces, drinks, answer) in nights.tests(512).items():
                said = forward(cut(weights), faces, drinks)[:, :, -1].argmax(-1)
                right[test] = (said == answer[..., 0]).float().mean(1).tolist()
        for i, town in enumerate(towns):
            print(f"step {step:3}  {town['C']:6} regulars   new guest {right['new'][i]:.2f}   the usual {right['usual'][i]:.2f}   returning regular {right['returning'][i]:.2f}")
    faces, drinks, _ = nights.evenings(128)
    guess = forward(cut(weights), faces, drinks)                    # a guess before every order
    loss = F.cross_entropy(guess.reshape(-1, L), drinks.reshape(-1)) * len(towns)
    for group in optimiser.param_groups:
        group["lr"] = 0.003 * min(1, (step + 1) / 200)
    optimiser.zero_grad()
    loss.backward()                                                # the only thing training asks for
    optimiser.step()
