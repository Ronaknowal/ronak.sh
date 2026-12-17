"""One forward pass and one gradient step of a tiny linear autoencoder, by hand.

Three input numbers are squeezed into a one-number code and rebuilt. Every quantity
printed here is one the lesson works through in its text.
"""
import numpy as np

x = np.array([2.0, 1.0, 2.0])        # one observation, 3 numbers
w = np.array([0.5, 0.0, 0.5])        # encoder weights: code h = w . x
v = np.array([0.8, 0.4, 1.0])        # decoder weights: reconstruction r = v * h

# forward pass
h = w @ x                            # the code, a single number
r = v * h                            # the reconstruction, 3 numbers
loss = np.mean((r - x) ** 2)         # squared error averaged over the 3 numbers
print("code h =", h)
print("reconstruction r =", r)
print("loss =", round(loss, 4))

# backward pass: the chain rule, from the loss back through the decoder, the code and the encoder
d_r = 2.0 * (r - x) / x.size         # dL/dr
d_v = d_r * h                        # dL/dv: each decoder weight scaled the code once
d_h = v @ d_r                        # dL/dh: the code fed all three outputs, so its gradient is a sum
d_w = d_h * x                        # dL/dw: the encoder only reaches the loss through h
print("dL/dr =", np.round(d_r, 4))
print("dL/dv =", np.round(d_v, 4))
print("dL/dh =", round(d_h, 4))
print("dL/dw =", np.round(d_w, 4))

# one gradient step with learning rate 0.1, then the same forward pass again
step = 0.1
w_new, v_new = w - step * d_w, v - step * d_v
h_new = w_new @ x
loss_new = np.mean((v_new * h_new - x) ** 2)
print("after one step: code h =", round(h_new, 4), " loss =", round(loss_new, 4))
