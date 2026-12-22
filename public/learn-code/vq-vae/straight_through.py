"""Where each loss term sends its gradient, by hand and by autograd.

One encoder output z_e, its nearest row e, and a stand-in for the decoder: the gradient that the
reconstruction loss sends back to the decoder's input, g = dL_rec/dz_q, is set to a fixed value.
"""
import numpy as np
import torch

beta = 0.25
codebook = np.array([[-1.0, 0.5], [0.5, 1.0], [1.0, -0.5], [-0.5, -1.0]])
z_e = np.array([0.4, -0.1])
g = np.array([0.3, -0.6])            # gradient of the reconstruction loss at the decoder input
k = int(np.argmin(((z_e - codebook) ** 2).sum(1)))
e = codebook[k]

# By hand: the straight-through copy gives the encoder g; the commitment term adds 2 beta (z_e - e).
enc_hand = g + 2 * beta * (z_e - e)
book_hand = np.zeros_like(codebook)
book_hand[k] = 2 * (e - z_e)        # the codebook term moves only the chosen row
print("chosen row", k, "e =", e)
print("by hand   encoder gradient:", enc_hand, " codebook gradient, row", k, ":", book_hand[k])

# Autograd: z_q = z_e + (e - z_e).detach() has the value e but the derivative of z_e.
ze = torch.tensor(z_e, requires_grad=True)
book = torch.tensor(codebook, requires_grad=True)
index = torch.cdist(ze[None], book).argmin(1)
eq = book[index][0]
z_st = ze + (eq - ze).detach()
recon = (z_st * torch.tensor(g)).sum()           # any loss whose gradient at z_q is g
codebook_term = ((ze.detach() - eq) ** 2).sum()
commitment = ((ze - eq.detach()) ** 2).sum()
(recon + codebook_term + beta * commitment).backward()
print("autograd  encoder gradient:", ze.grad.numpy(), " codebook gradient, row", k, ":", book.grad[k].numpy())
print("forward value of z_st:", z_st.detach().numpy(), "(equal to e)")
print("rows that received a gradient:", [int(i) for i in torch.nonzero(book.grad.abs().sum(1)).flatten()])
print("agree:", bool(np.allclose(ze.grad.numpy(), enc_hand) and np.allclose(book.grad.numpy(), book_hand)))
