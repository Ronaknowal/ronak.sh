# Run the complete density-clustering programs

Keep the files linked in the lesson's file index together. `programs/` contains the instructional programs, `iris.csv`, `recorded_iris_fits.json`, the Iris attribution, and the reused `disjoint_set.py` and `silhouette_chunked.py` helpers. `original-programs/` contains nine independent standalone demonstrations and their outputs. A program imports siblings from its own directory; run it from that directory so its relative input paths resolve. For the standalone original `dbscan_iris.py`, copy the supplied [iris.csv](programs/iris.csv) beside that original file before running it: its `Path(__file__).with_name("iris.csv")` resolves beside the source. The new offline reader already receives the CSV beside its own source. The original demonstrations are separate files, not modules imported by the new programs.

## Prepare Python

The outputs match under NumPy 2.3.5, SciPy 1.18.1 and scikit-learn 1.9.1 and under NumPy 2.4.4, SciPy 1.16.2 and scikit-learn 1.7.2. Create a virtual environment with Python 3.12 and install one of these sets when you want the same library interfaces. The selected examples compare specific finite cases; matching package versions does not promise identical floating-point text on every platform.

On Windows PowerShell:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install numpy==2.3.5 scipy==1.18.1 scikit-learn==1.9.1
.\.venv\Scripts\python.exe -X utf8 -B -c "import sys,numpy,scipy,sklearn; print(sys.version); print(numpy.__version__, scipy.__version__, sklearn.__version__)"
```

On macOS or Linux:

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install numpy==2.3.5 scipy==1.18.1 scikit-learn==1.9.1
.venv/bin/python -B -c 'import sys,numpy,scipy,sklearn; print(sys.version); print(numpy.__version__, scipy.__version__, sklearn.__version__)'
```

Activation is optional: call the environment's Python executable directly. In the commands below, `python` means that executable. No R installation is needed for this lesson. The optional `hdbscan` package is discussed separately below.

## Choose the operation you have just studied

From `programs/`, run one complete file with `python -X utf8 -B filename.py`. The following sequence follows the lesson; each row names the purpose and the inputs it uses.

| File | Operation and input | Required sibling files |
| --- | --- | --- |
| `density_neighbourhoods.py` | Closed neighborhoods, rank including self, and great-circle distance on new tiny rows | none |
| `dbscan_on_demand.py` | Queue expansion and noise-to-border reassignment on five rows | `density_neighbourhoods.py` |
| `density_geometry.py` | Training means/scales, frozen transformation and changed distance geometry | `density_neighbourhoods.py`, `dbscan_on_demand.py` |
| `iris_density_analysis.py` | Validate 150 supplied Iris rows and read seven saved fit reports; it does not fit | `iris.csv`, `recorded_iris_fits.json` |
| `optics_ordering.py` | Indexed heap operations and a new four-row OPTICS comparison | `density_neighbourhoods.py` |
| `optics_radius_extraction.py` | Radius extraction from a supplied ordering and a new four-row direct comparison | `optics_ordering.py`, `dbscan_on_demand.py`, `density_neighbourhoods.py` |
| `optics_xi_extraction.py` | Xi extraction from fixed reachability arrays and three supplied strips | `optics_radius_extraction.py` and its dependencies |
| `mutual_reachability_tree.py` | On-demand Prim edges and threshold components on four rows | `disjoint_set.py`, `density_neighbourhoods.py` |
| `density_hierarchy.py` | Equal-weight merge batches, condensation, EOM, strengths and GLOSH on supplied weighted trees | `disjoint_set.py`, `mutual_reachability_tree.py` and its dependencies |
| `density_validity.py` | Strict finite Euclidean DBCV and explicitly different reference conventions | `mutual_reachability_tree.py` and its dependencies |
| `density_query_extensions.py` | Weighted neighborhoods, supplied sparse distances, halo reconciliation and frozen-core queries | `disjoint_set.py`, `density_neighbourhoods.py`, `dbscan_on_demand.py` |
| `density_metrics.py` | General ID/noise alignment, pair agreement and focal silhouette | `silhouette_chunked.py` |
| `density_analysis_template.py` | Training-only scaling, candidate selection, frozen reporting, ordinary pipeline and held-out queries on eight constructed rows | all imported density helpers and their dependencies; no Iris file required for the default route |

The file index supplies every dependency, not only the file whose main function you are running. Importing a new helper does not run its guarded `main()`. The reused whole silhouette source also has a guarded demonstration; the new adapter calls its function, not that demonstration.

The template's default eight rows are a constructed computational example, not a new real-data benchmark. Its optional CSV reader accepts an ID column and finite feature columns; that input branch is explained in the source but was not exercised in the recorded default execution. Supply data only after deciding which columns represent observations, which metric is appropriate, and which annotations must remain outside the fitting features.

## Read the outputs

The outputs were first recorded with Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1 and scikit-learn 1.9.1. Every program in `programs/` and `original-programs/` was then run again with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and scikit-learn 1.7.2 and printed the same text. `optics_xi_extraction.py` and `density_hierarchy.py` later lost two and one comparison rows that duplicated practice answers; their outputs come from that second environment. Outputs are stored beside each program as `*.stdout.txt` (in `programs/`) or `*.recorded.txt` (in `original-programs/`).

The seven Iris fit reports in `recorded_iris_fits.json` keep their original sample, settings, labels and scores; `iris_density_analysis.py` validates and prints those records and does not refit. The standardizer state drawn in the lesson (four means and four population scales) is computed from the 150 rows, exactly as `StandardScaler` computes it.

The optional route `ordinary_contrib_validity` in `density_validity.py` needs the separate `hdbscan` package and is not called by `main`, so no output is shown for it. The CSV branch of `density_analysis_template.py` is likewise optional; the stored output comes from its default eight-row construction.

## Ordinary tools and convention boundaries

The ordinary routes use the actual NumPy/SciPy/scikit-learn APIs shown in the complete sources: neighbor queries, `StandardScaler`, `DBSCAN`, `OPTICS`, radius/Xi extraction, minimum spanning tree comparison, sparse input and `Pipeline`. Scratch comparisons are restricted to the specified finite rows, declared metric, tie rule and parameter convention. In particular, sorted rank counts self, sparse absence is not distance zero, and HDBSCAN package `min_samples` conventions differ.

`density_validity.py` also exposes an optional call to `hdbscan.validity.validity_index` for Euclidean inputs. That actual optional API route was not executed. The research source inspected contrib `hdbscan` 0.8.44 and an exact pinned implementation; the local convention adapters are named teaching calculations, not claims of executed upstream parity. Install the optional package only when you want to investigate its separate convention and compatibility. The strict scratch score can diagnose unsupported small/degenerate clusters instead of returning a fabricated scalar.

`density_hierarchy.py` teaches finite positive merge-tree operations. Its supplied trees are not claimed to be fitted Euclidean mutual-reachability trees. The ordinary HDBSCAN source in the original demonstrations and the manuscript's documented API route have their own clearly attributed roles. A membership strength and GLOSH number are hierarchy-relative quantities, not calibrated posterior probabilities.

For scientific interpretation, read the lesson's annotated sources and convention explanations before comparing numbers from different packages. The lesson's finite calculations follow the stated geometry, population and source convention; they do not reproduce the original HDBSCAN density-consistency proofs or the DBCV paper's experiments.
