import math

drift, diffusion, innovation = 0.3, 0.8, -0.5
for step in (1.0, 0.25, 0.0625):
    systematic = drift*step
    noise = diffusion*math.sqrt(step)*innovation
    variance = diffusion**2*step
    print(f"h={step:.4f}: drift={systematic:.4f}, noise={noise:.4f}, variance={variance:.4f}")
step_seconds = 0.25
step_milliseconds = 1000*step_seconds
drift_per_ms = drift/1000
diffusion_per_sqrt_ms = diffusion/math.sqrt(1000)
seconds = drift*step_seconds + diffusion*math.sqrt(step_seconds)*innovation
milliseconds = (drift_per_ms*step_milliseconds
                + diffusion_per_sqrt_ms*math.sqrt(step_milliseconds)*innovation)
print(f"same update in seconds: {seconds:.6f}")
print(f"same update in milliseconds: {milliseconds:.6f}")
