import torch

# 1. Small values vanish in float16.
print("Adam's default eps in float16:", float(torch.tensor(1e-8, dtype=torch.float16)))
print(
    "Adam's default eps in bfloat16:",
    f"{float(torch.tensor(1e-8, dtype=torch.bfloat16)):.6g}",
)

# 2. An optimizer whose state is float16 divides by zero.
for gradient in [0.0, 1e-4]:
    weight = torch.nn.Parameter(torch.ones(1, dtype=torch.float16))
    optimizer = torch.optim.Adam([weight], lr=1e-3)
    weight.grad = torch.tensor([gradient], dtype=torch.float16)
    optimizer.step()
    second_moment = float(optimizer.state[weight]["exp_avg_sq"])
    print(
        f"float16 Adam, gradient {gradient}: weight {float(weight)}, second moment {second_moment}"
    )

# 3. The remedy: keep the weight and optimizer state in float32.
weight = torch.nn.Parameter(torch.ones(1, dtype=torch.float32))
optimizer = torch.optim.Adam([weight], lr=1e-3)
weight.grad = torch.tensor([1e-4])
optimizer.step()
print("float32 Adam, gradient 0.0001: weight", repr(float(weight)))

# 4. Loss scaling: multiply by 2**16 before storing in float16, divide in float32.
gradient = 1e-8
print(
    "unscaled gradient in float16:", float(torch.tensor(gradient, dtype=torch.float16))
)
scale = 2.0**16
stored = torch.tensor(gradient * scale, dtype=torch.float16)
recovered = float(stored.float()) / scale
print(
    f"scaled by 2^16: stored {float(stored):.6g}; recovered {recovered:.6g}; "
    f"relative error {abs(recovered - gradient) / gradient:.3g}"
)
