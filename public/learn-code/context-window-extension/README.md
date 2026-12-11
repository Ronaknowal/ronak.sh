# Context window extension: programmes

These files accompany the lesson *Context Window Extension (RoPE Scaling, YaRN, NTK-Aware)*.

| File | What it does | Needs |
| --- | --- | --- |
| `rope_extension.py` | Computes rotary frequencies under Position Interpolation, base change (NTK-aware), dynamic base change, YaRN (paper ramp and library ramp) and the llama3 rule; checks three identities; computes the attention-row example. | Python 3.10+, NumPy |
| `rope_extension-output.txt` | What `rope_extension.py` printed with Python 3.12.8 and NumPy 2.4.4. | |
| `transformers_bridge.py` | Calls the frequency functions of Hugging Face transformers on small in-memory configurations and compares them with `rope_extension.py`. | NumPy, PyTorch, transformers 5.5.4 |
| `transformers_bridge-output.txt` | What `transformers_bridge.py` printed with transformers 5.5.4 and PyTorch 2.6.0 (standard output only). | |
| `data-provenance.md` | Where every number comes from. | |

Run from this folder:

```
python rope_extension.py
python transformers_bridge.py
```

Neither programme downloads anything, loads model weights or uses random numbers. `transformers_bridge.py` imports `rope_extension.py`, so keep both files in the same folder. It stops with a message if your transformers version is not 5.5.4, because these internal functions change between versions; read your version's `modeling_rope_utils.py` and adjust the calls if you use another one.

Running example: one attention head that rotates 32 numbers (16 pairs), base 10000, trained length 4096 and extension factor 8.
