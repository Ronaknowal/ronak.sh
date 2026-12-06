# Ring Attention: the data, the model and the programs

## The hand movements

The data is [UCI Libras Movement](https://archive.ics.uci.edu/dataset/181/libras%2Bmovement) (DOI 10.24432/C5GC82), by Daniel Baptista Dias, Sarajane Marques Peres and Helton Hideraldo Bíscaro. It is available under the CC BY 4.0 license. Keep this credit if you share the data.

`movement_libras.data` has 360 rows. Each row holds 45 positions of a hand, as x and y, followed by a movement class from 1 to 15. Both coordinates lie between 0 and 1. **y is measured from the top**, as in an image, so a larger y is lower. Draw the paths that way: drawn the other way up, every clockwise arc looks anti-clockwise.

The rows are hand movements. They are not video, and they are not translations of sign language.

## The saved model

`movement-attention-model.json` holds a small classifier from the Self-Attention lesson:

1. Each coordinate v becomes 2v − 1.
2. A 24 × 2 map with 24 biases, followed by tanh, gives each point 24 features.
3. Two attention heads of 12 channels read all 45 points. The query, key, value and output maps are 24 × 24 and have no biases.
4. The saved features are added, the 45 rows are averaged, and a 15 × 24 map with 15 biases gives the class scores.

It has 2,751 parameters. It uses no position encoding, causal mask, dropout or normalization.

The 360 rows include 30 exact copies, which were removed. The other 330 were split into 220 for training, 50 for choosing a training step and 60 for testing. Training used 200 steps of Adam with a learning rate of 0.01 and random seed 101. The saved step had the highest validation macro-F1; ties went to the lower cross-entropy, then to the earlier step.

This lesson does not train the model again. It only runs it in two ways: on one device, and split over several owners. The model gets both recordings shown in the lesson wrong: recording 77 has class 4 and is classified as 5, and recording 20 has class 1 and is classified as 2. Recording numbers count from 1 and point numbers count from 0.

## The programs

| File | What it does | Needs |
| --- | --- | --- |
| `ring-attention-reference.py` | Ring attention, forward and backward, simulated in one process | NumPy |
| `projected-ring-gradients.py` | Carries the gradients on to the learned maps and the input | NumPy, PyTorch, the file above |
| `attention-partition-study.py` | Checks outputs and gradients, runs the saved model, writes `partition-results.json` | NumPy, PyTorch, the first file, the model and the data |
| `systems-calculations.py` | Counts pairs, bytes and times, writes `systems-results.json` | NumPy |
| `distributed_ring.py` | Passes the blocks between real processes on the CPU | PyTorch |

All five ran with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on the CPU of a Windows computer. The last one ran as three processes started one by one. Starting it with `torchrun` failed on that computer with a connection error. No program was run on a GPU.

## What the times mean

The times in the lesson are calculations from assumed speeds: 100 TFLOP/s of computing, 50 GB/s in each direction of a link, and a delay of 2 µs per transfer. They count only the two large matrix products of attention. They are not measurements of any device. The byte counts cover the named buffers of the forward pass, not the peak memory of a real run.
