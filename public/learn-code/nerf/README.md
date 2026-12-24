# Programs of the 3D vision lesson

Python 3.12 with NumPy 2.4, SciPy 1.16 and PyTorch, on a CPU. Nothing is downloaded and no graphics card is used.
Files ending in `.stdout.txt` hold the printed output; `fit_grid_starts.stdout.txt` belongs to `python fit_grid.py --starts`.

| Program | What it does | Time |
| --- | --- | --- |
| `floor_plan.py` | the two made scenes, the cameras, the exact pictures; the scores for copying the nearest picture and for mixing the two nearest | 1 s |
| `one_ray.py` | the hand ray, cutting it finer, a thin post, a second look, one slope | 1 s |
| `fit_grid.py` | fits fog on a grid to pictures; `--starts` repeats four fits from two other random starts | about 30 s a fit |
| `wrong_shape.py` | a bare drum that returns every training picture | 10 s |
| `encode_line.py` | five ways to write a position, two starts each | 1 min |
| `one_splat.py` | the shadow of a splat, checked against projected points; the order of two splats | 2 s |
| `fit_splats.py` | fits splats, with copying, splitting and removing | about 30 s a fit |
| `broken_ray.py`, `broken_ray_solution.py` | practice 6 | 1 s |

Run them from the folder they are in. `python fit_grid.py --all` and `python fit_splats.py --all` repeat every fit
of the page and write the JSON files that the drawings read. On a slow or busy computer they need longer.
The programs that fit use one processor thread, set inside each program. The last printed digits can depend on the library versions.
