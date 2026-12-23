"""One pixel, by hand and with autograd: what a volume renderer adds up along a ray."""
import torch


def composite(alpha, grey):
    """alpha[i]: share of the arriving light path stopped at sample i. Sample 0 is nearest."""
    reach = torch.cumprod(torch.cat([torch.ones(1), 1 - alpha[:-1]]), 0)
    weight = reach * alpha
    return (weight * grey).sum(), weight


grey = torch.tensor([0.0, 0.9, 0.0, 0.2], requires_grad=True)
alpha = torch.tensor([0.0, 0.5, 0.0, 1.0], requires_grad=True)
pixel, weight = composite(alpha, grey)
pixel.backward()
show = lambda values: "  ".join(f"{v:6.3f}" for v in values.tolist())
print("weights                    ", show(weight))
print(f"pixel                        {pixel.item():.3f}")
print("change of pixel per grey   ", show(grey.grad))
print("change of pixel per alpha  ", show(alpha.grad))

print("\nmove the bright half-clear sample along the ray")
for place in range(3):
    a, c = torch.zeros(4), torch.zeros(4)
    a[3], c[3], a[place], c[place] = 1.0, 0.2, 0.5, 0.9
    print(f"at sample {place}: pixel {composite(a, c)[0].item():.3f}")
