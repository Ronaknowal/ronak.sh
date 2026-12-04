# Run the clustering-evaluation programs

Download the files you want from the lesson's file index into one ordinary directory. Every example is a complete `.py` file rather than an isolated notebook cell. Open a terminal in that directory. The commands below use `python`; on Windows use `py -3.12` instead if that is how your Python installation is selected.

The outputs shown in the lesson were produced by running each file, unchanged, with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and scikit-learn 1.7.2. An output from a different installed version or platform may differ in printed precision, fitted bin names, initialization details or safeguards. Renaming bins alone does not change a partition. Read the declared mechanism and fitting contract before comparing output.

Create a local environment and install the ordinary packages:

```bash
python -m venv .venv
```

Activate it with `.venv\Scripts\activate` on Windows Command Prompt, `.venv\Scripts\Activate.ps1` in PowerShell, or `source .venv/bin/activate` on macOS/Linux. Then install the versions used for the lesson's outputs:

```bash
python -m pip install numpy==2.4.4 scipy==1.16.2 scikit-learn==1.7.2
```

A compatible newer environment is a reasonable exploration, but it is a separate run. No Torch, GPU, Jupyter or web service is needed. The memory-intensive dense example uses tiny data intentionally; prefer the chunked route for a larger dense comparison.

## Begin with a neighborhood and a pair board

```bash
python silhouette_dense_reference.py
python pair_agreement_reference.py
python information_scores.py --core
```

The first two commands run the small silhouette and pair-agreement examples. `--core` restricts the information program's printed demonstration to the entropy, MI and NMI route explained first; the complete source remains visible. Without that option, the program also computes expected MI and AMI and checks the named ordinary APIs.

## Keep sibling helpers beside their callers

Run the deeper programs after reading the mechanisms they implement:

```bash
python internal_indices.py
python information_scores.py
python partition_diagnostics.py
python coassignment_support.py
python gap_reference.py
python cophenetic_fidelity.py
python silhouette_chunked.py
python silhouette_focal_sample.py
```

`partition_diagnostics.py` imports `information_scores.py`. `silhouette_focal_sample.py` imports `silhouette_chunked.py`. Put each caller and helper in the same directory; importing the helpers does not run their demonstrations because their main blocks are guarded. The small examples are declared constructed fixtures, not extra sampled Iris studies. `gap_reference.py` chooses the SVD factor size from the table's shape while retaining every right axis.

The seventy-assignment enumeration and the exact weighted-probe fit are also executable:

```bash
python fixed_margin_enumeration.py
python weighted_probe_stability.py
```

Neither a seed nor a larger iteration count makes repeated training IDs into new distinct evaluation observations. The weighted-probe program enumerates tiny sorted one-dimensional cuts. It is not a general-purpose exact multi-dimensional KMeans solver.

## Use the exact real-data file

Save [iris.csv](iris.csv) beside the two Iris programs and run from that directory:

```bash
python iris_descriptive_comparison.py
python iris_heldout_report.py
```

This CSV contains the corrected offline scikit-learn Iris measurements, four named centimetre features, `row_id` and the species annotation. Its SHA-256 is `13c9255444bce09fd9df60cccfec34d5b0a0eeebc06008fb4e2b836aa2caf78a`. Keep the feature order and IDs; ID and species never enter the fitting feature array. Iris is Fisher's real historical dataset, UCI DOI [10.24432/C56C76](https://doi.org/10.24432/C56C76), licensed CC BY 4.0. The [provenance note](data-provenance.md) explains why the corrected offline copy differs from older copies at two records. There is no online data fetch in these examples.

The descriptive program fits transformations on all 150 rows to describe that fixed dataset. Its short names `raw4`, `scaled4`, `pca2` and `white2` are the lesson's raw cm, standardized, two-PC and whitened two-PC representations. The held-out program uses its separate 90/30/30 fit/selection/report protocol. Do not substitute whole-set descriptive fitted state into the report protocol. If you change rows or preprocessing, label the new analysis honestly.

## Make a report on your own CSV

First run the complete deterministic forty-row tutorial fixture:

```bash
python clustering_report_template.py
```

This two-feature fixture is explicitly constructed. Its output includes the training-only scaler means and scales, the chosen center array, role IDs, eligibility and report results, and a scratch-versus-ordinary residual check.

For an ordinary CSV, choose stable unique IDs and declare numeric feature columns explicitly:

```bash
python clustering_report_template.py --csv objects.csv --features length width depth --id-column object_id --reference-column material
```

The optional `--reference-column` supplies an afterward annotation. Omit it if your data has no complete reference assignment. It must not also be a fitting feature. Feature cells must be finite numeric values; empty or duplicate IDs and incomplete annotations cause a specific error. Decide a missing-data policy before using this small template. Its default candidate k values, minimum fitting-group size, 60/20/20 split and score/tie rule are declared teaching choices; use `--candidates` and `--minimum-fit-size` or edit the source to change them when your use requires it. Keep a record of changes and reserve final report rows before using them to choose anything.

No rejecting method is fitted here, so assignment coverage is 1. A method with abstention requires the lesson's explicit inclusion and coverage policy. The template's scratch nearest-center distortion and ordinary `transform` counterpart use frozen fitted centers in the same standardized geometry.

## The ordinary R alternative is source-only here

`gap_reference_R.R` uses the `cluster` package's `clusGap`, `spaceH0="scaledPCA"`, `d.power=2` and `maxSE`'s `Tibs2001SEmax` route. It is a complete calling example, but no R output is claimed in this lesson. In an R installation with that package available:

```bash
Rscript gap_reference_R.R
```

Read the finite-convention comparison first. R uses the sample standard deviation across reference replicates and a last-k fallback, while the Python reference uses the paper's B divisor and an explicit unresolved terminal boundary. Their sampling and fitting implementations and random streams also differ. Equal intent does not promise identical fits or the same selected k. Keep the output from your actual R environment if you make that comparison.

The lesson file index includes all fifteen Python files, this R file, the CSV and this guide.
