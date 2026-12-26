# Programs of the lesson "Responsible Animal, Human-Tissue and Preclinical Neural Research"

Python 3 with NumPy and SciPy, one processor thread. No data is downloaded: every record is
simulated, and the treatment is fictional.

| file | what it is | numbers of the page it holds |
|---|---|---|
| `literature.py` | makes one simulated record of 60 attempted studies and holds every reader (pool everything published, adjust by the published bias, checklist only, the random piles, registered only, both filters, trim and fill, the precision-effect test, the largest study, say no, drawer opened, and the limit) | none by itself |
| `final_run.py` | the final run over the whole grid, then the ten success lines | every simulated number on the page |
| `finals-q025.json`, `finals-q010.json` | everything the final run measured, at a share of .25 and of .10 that randomise and blind, full digits | the tables of sections 6 and 7, the second lab, the opening, the answer and the closing table |
| `lab_records.json` | the first eight records of eight settings, kept whole, with every reader's interval | the drawing of one record and the first lab |
| `finals.txt` | what `python final_run.py judge` printed | the success lines shown on the page |

To repeat the final run:

```
python -B final_run.py 0.25     # about four minutes
python -B final_run.py 0.10     # about four minutes
python -B final_run.py judge > finals.txt
```

Seeds: 1,700,000 + 10,000 × cell index + run, the same seed for the useless and the real
treatment. Where each setting comes from is in `data-provenance.md`.
