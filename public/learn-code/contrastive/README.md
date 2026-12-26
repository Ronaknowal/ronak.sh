# Learning by finding the partner

The programs of the lesson "Contrastive Learning (SimCLR, MoCo, InfoNCE Loss)".

| File | What it does |
|---|---|
| `lineup.py` | start here: what the score of a line-up can prove, added up exactly; a few seconds, NumPy only |
| `contrast.py` | SimCLR and MoCo in readable form, one drawer of socks, on a processor |
| `socks.py` | draws the photographs |
| `broken_list.py` | practice 4: a list of keys with three faults, and the checks that find them |
| `ssl_eval.py` | the ruler of the lesson on views and evaluation: probes, few-label draws, spread and rank, intervals |
| `test_contrastive.py`, `test_ssl_eval.py` | tests |
| `data.py` | makes and stores the drawers and the digits in `data/` |
| `study.py` | the trainer behind the tables: many small networks side by side |
| `runs.py` | all trainings of the lesson, with the settings in `settings.json` |
| `score.py` | measures the saved features with `ssl_eval.py` |
| `pixels.py`, `handmade.py` | two rivals without training: raw pixels, and a rule somebody can write down |
| `results.json` | every score of every drawer |

Needed: Python 3.10 or newer, NumPy, PyTorch. For the digits also scikit-learn and SciPy.

    python lineup.py
    python contrast.py            # SimCLR with 1 and with 254 strangers
    python contrast.py list       # batches of 32 and a list of old keys; takes longer
    python test_contrastive.py

The tables of the lesson, from the beginning (a graphics card helps):

    mkdir data
    python data.py socks 1000 1001 1002 1003 1004 1005 1006 1007 1008 1009
    python runs.py socks
    python runs.py lists
    python score.py saved/socks 0 1 socks.jsonl socks
    python score.py saved/lists 0 1 lists.jsonl socks

For the digits:

    python data.py digits 1000 1001 1002 1003 1004 1005 1006 1007 1008 1009
    python runs.py digits
    python score.py saved/digits 0 1 digits.jsonl digits

`score.py` deletes each file of features after measuring it. With fewer drawers, change `SEEDS` in `runs.py`.

## Names in `results.json`

`arms` holds, for each kind of training, ten numbers for each score, in the order of `seeds`.

| Name | Training |
|---|---|
| `k1` ... `k64`, `k0` | so many strangers; `k0` is all 254. With `long`: 6,000 steps |
| `tau0.1` and so on | 254 strangers at this temperature |
| `look-alikes`, `random` | look-alikes taken out, or as many others at random. With `-same`: both at the setting of `k0` |
| `linear`, `none` | the two other heads |
| `l32` | list of 32 keys, m = 0.99 |
| `m0.99`, `m0.999`, `m0-same`, `m0.9-same` | list of 1,024 keys, one setting; `m0.0`, `m0.9`: their own learning rate |
| `renewed` | m = 0, all keys computed anew in every step |
| `one0`, `one1` | 31 strangers from the batch, keys trained or not |
| `sup5` | training on the labels alone; `h5` is the network's own answer, `probe5` the probe on its features |
| `d-` in front | the digits |

`h1`, `h5`, `hall`: designs (or digits) read from h with 1, 5 or all labelled examples; `z5`, `zall`: from z;
`hlight`: how well the lamp is read from h; `rawlight`: from z before it is scaled; `hblank`: features of h that never
change; `agree`, `even`: agreement and evenness of z; `loss`: mean of the last 100 steps.
