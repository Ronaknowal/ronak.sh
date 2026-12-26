# Meta-learning libraries: the programs

Python 3 with PyTorch; `kitchen_jax.py` needs JAX. No download is needed. We used Python 3.12, PyTorch 2.6.0 and JAX 0.7.2, double precision,
one processor thread. Run everything from this folder.

| Program | What it does | Time |
|---|---|---|
| `maml_lines.py` | One outer step of MAML in a dozen lines, tried on the jam kitchen. | seconds |
| `kitchen.py` | The number that each mistake prints, the two causes behind two of them, resting places, momentum. | seconds |
| `slopes_as_functions.py` | The kitchen with `torch.func`, and what goes wrong there loudly or silently. | seconds |
| `kitchen_jax.py` | The kitchen in JAX, in 32 and 64 bits. | seconds |
| `five_checks.py` | The five checks. Import `five_checks` and give it your own program: `program(net, tasks)` returns loss, slope, predictions. | imported |
| `programs.py` | The outer step with a switch for each mistake, the made-up farms, the small networks. | imported |
| `checks.py` | 17 programs, 10 starts, all checks. Writes `checks.json`. | one to two minutes |
| `curves.py` | Five programs, three starts, 100 outer steps. Writes `curves.json`. | one to two minutes |
| `cost.py` | Time of one outer step in four ways: `python cost.py cpu`; `python cost.py cuda` also measures memory. | about a minute |

`*.stdout.txt` holds what the programs printed for us; a warning of PyTorch about `.backward(create_graph=True)` goes to the error channel and was therefore never in these files. `cost_card.stdout.txt`
is `cost.py cuda`. Times differ from run to run and from machine to machine; everything else should repeat up to rounding.

`pilot/` holds three small programs that ran before the plan was fixed: `matrix.py` (one start), `company.py` (batch normalisation with moving and with
frozen averages) and `optim_flag.py` (PyTorch's own optimisers with `differentiable=True`).
`data-provenance.md` says where the numbers come from.
