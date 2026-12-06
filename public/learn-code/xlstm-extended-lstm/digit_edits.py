"""Change two handwritten digits and see which class each saved reader favours after every row.

Needs row-sequence-fits.npz, row_sequence_models.py and the three optdigits files in the
same folder. It loads the six saved models; nothing is trained here.
"""
from pathlib import Path
import numpy as np
import torch
from row_sequence_models import DigitReader, load_data

FOLDER = Path(__file__).parent


def saved_reader(arrays, kind, seed=19):
    prefix = f"{kind}_seed{seed}__"
    model = DigitReader(kind)
    model.load_state_dict({name[len(prefix):]: torch.from_numpy(arrays[name].copy())
                           for name in arrays.files if name.startswith(prefix)})
    return model.eval()


@torch.no_grad()
def main():
    torch.set_num_threads(1)
    arrays = np.load(FOLDER / "row-sequence-fits.npz")
    roles, about = load_data()
    images, labels = roles["validation"]
    for index in (35, 142):
        image = images[index:index + 1]
        erased = image.clone()
        erased[:, 5:] = 0
        inputs = {"whole image": image, "rows 6-8 erased": erased,
                  "rows reversed": image.flip(1), "blank": torch.zeros_like(image)}
        line = about["training_source_ids"]["validation"][index]
        print(f"image from line {line}, label {int(labels[index])}")
        for kind in ("lstm", "slstm", "mlstm"):
            model = saved_reader(arrays, kind)
            scores = {name: model(rows)[0][0] for name, rows in inputs.items()}
            for name, values in scores.items():
                print(f"  {kind:5} {name:15}", *values.argmax(-1).tolist())
            # Rows 1-5 are the same in both images, so the first five answers must agree.
            assert torch.allclose(scores["whole image"][:5], scores["rows 6-8 erased"][:5], atol=1e-5)


if __name__ == "__main__":
    main()
