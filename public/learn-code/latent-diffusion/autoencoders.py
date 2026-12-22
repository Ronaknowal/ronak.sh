"""Stage one: three autoencoders for the 8 x 8 digits, one per downsampling factor f.

    f = 2: a 4 x 4 grid with c = 2 numbers per position (32 numbers per image)
    f = 4: a 2 x 2 grid with c = 4 numbers per position (16 numbers)
    f = 8: a 1 x 1 grid with c = 8 numbers                (8 numbers)

Each is trained on the training images with a squared reconstruction error and a slight KL
penalty (weight 1e-4). The programme reports what each keeps, how far its latents are from unit
size, and the scale factor that fixes that. Writes autoencoders.pt (the weights, for the other
programmes) and autoencoders.json (results and the f = 4 decoder, for the lesson's drawings).
"""
import json

import numpy as np
import torch

from ldm_core import Autoencoder, Judge, as_images, as_pixels, autoencoder_loss, load_digit_splits, rounded, train_autoencoder

torch.set_num_threads(4)
pixels, labels, train, val, test = load_digit_splits()
held = np.concatenate([val, test])                       # 540 images the models never train on
judge = Judge(pixels, labels, train)
x_train, x_test = as_images(pixels[train]), as_images(pixels[test])
print(f"images: train {len(train)}, validation {len(val)}, test {len(test)}; held out for comparisons {len(held)}")
print(f"classifier on the test images: accuracy {np.mean(judge.digits(pixels[test]) == labels[test]):.3f}")

rng = np.random.default_rng(3)
subsets = [rng.choice(train, size=len(held), replace=False) for _ in range(3)]
floor = [judge.frechet(pixels[s], pixels[held]) for s in subsets]
print(f"Frechet distance, 540 training images against the 540 held-out ones: "
      f"{np.mean(floor):.2f} (three draws: {', '.join(f'{v:.2f}' for v in floor)})")

show = [int(i) for i in test[[0, 3, 5, 9, 12, 20]]]       # six test digits for the drawings
models, results = {}, {}
print("\n  f   grid      numbers   test RMSE   classifier on      Frechet of     latent sd   posterior   KL per   scale")
print("                per image   (0 to 1)    reconstructions    reconstructed   (raw)       sd          image    factor")
for f, c in [(2, 2), (4, 4), (8, 8)]:
    torch.manual_seed(f)
    model = train_autoencoder(Autoencoder(f, c), x_train, steps=4000, kl_weight=1e-4, seed=f)
    models[f] = model
    with torch.no_grad():
        mean_test, log_var_test = model.encode(x_test)
        recon_test = as_pixels(model.decoder(mean_test))
        mean_train, _ = model.encode(x_train)
        recon_train = as_pixels(model.decoder(mean_train))
        _, _, kl = autoencoder_loss(model, x_test, 1e-4, torch.Generator().manual_seed(0))
    rmse = float(np.sqrt(((recon_test - pixels[test]) ** 2).mean()))
    acc = float(np.mean(judge.digits(recon_test) == labels[test]))
    position = {int(i): k for k, i in enumerate(train)}
    ceiling = [judge.frechet(recon_train[[position[int(i)] for i in s]], pixels[held]) for s in subsets]
    sd = float(mean_train.std())
    first = mean_train[torch.randperm(len(train), generator=torch.Generator().manual_seed(0))[:128]]
    scale = float(1 / first.std())                         # 1 / sigma-hat from one batch, as in the paper
    post_sd = float(torch.exp(0.5 * log_var_test).mean())
    side = 8 // f
    print(f"  {f}   {side} x {side} x {c}   {c * side * side:7d}   {rmse:9.4f}   {acc:13.3f}   {np.mean(ceiling):13.2f}"
          f"   {sd:9.3f}   {post_sd:9.4f}   {float(kl):6.1f}   {scale:6.4f}")
    with torch.no_grad():
        idx = [list(test).index(i) for i in show]
        results[f] = {
            "c": c, "side": side, "rmse": round(rmse, 4), "accuracy": round(acc, 3), "ceiling": rounded(ceiling, 2),
            "latent_sd": round(sd, 3), "scale": round(scale, 5), "posterior_sd": round(post_sd, 4),
            "channel_sd": rounded(mean_train.std(dim=(0, 2, 3)), 3),
            "latents": [rounded(mean_test[k].flatten(), 4) for k in idx],
            "recon": [rounded(recon_test[k], 3) for k in idx],
        }

print("\nscale factor from the first batch of 128 against the whole training set:")
for f in models:
    with torch.no_grad():
        m, _ = models[f].encode(x_train)
    print(f"  f = {f}: 1 / sd of one batch {results[f]['scale']:.4f}, 1 / sd of all {1 / float(m.std()):.4f}, "
          f"channel sds {', '.join(f'{v:.2f}' for v in results[f]['channel_sd'])}")

decoder = [{"w": rounded(m.weight, 4), "b": rounded(m.bias, 4)} for m in models[4].decoder if isinstance(m, torch.nn.Conv2d)]
torch.save({f: m.state_dict() for f, m in models.items()}, "autoencoders.pt")
with open("autoencoders.json", "w") as out:
    json.dump({"floor": rounded(floor, 2), "show": show, "originals": [rounded(pixels[i], 3) for i in show],
               "labels": [int(labels[i]) for i in show], "models": results, "decoder4": decoder}, out, separators=(",", ":"))
print("saved autoencoders.pt and autoencoders.json")
