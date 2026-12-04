# NOAA monthly CO₂ subset

- Source: NOAA Global Monitoring Laboratory, Carbon Cycle Greenhouse Gases group, Mauna Loa monthly average atmospheric CO₂.
- Source CSV: https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.csv
- Data explanation: https://gml.noaa.gov/ccgg/trends/data.html
- Public-domain and attribution conditions: https://gml.noaa.gov/about/disclaimer.html
- Retrieved 2026-09-12. Source header file creation 2026-09-05. SHA-256 of the full downloaded source file: dcf0198658c87ebb5e3b2ce807fe3a52e1d5f000aa0479fb1bf334afb7adde4d.
- This file keeps 120 rows, January 1990 through December 1999 inclusive. Fields: year, month, decimal_date, co2_ppm. The last is the source's monthly average; decimal_date is the source's decimal date. No synthetic data were inserted, and no measurements were altered, smoothed or labelled. NOAA's monthly averages are an already-aggregated scientific product.
- NOAA explains that monthly means are derived from daily means and adjusted to the center of the month to address asymmetric missing days. NOAA marks interpolated months with a negative standard deviation or uncertainty; none of the months in this range is marked. The spread and count columns were checked for that mark and then dropped, because the programs do not use them. No raw daily data are included.
- The source includes Scripps observations for 1958–1974; the chosen range is later NOAA data. The 2022–2023 alternate-site interval is outside this extract.
- The program's time input (year − 1990) + (month − 0.5)/12 is an evenly spaced monthly coordinate built for the lesson. It does not reuse the source decimal date or pretend each observation occurred at that exact instant.
- The noise variance 0.09 ppm² is the lesson's modeling assumption, not NOAA's reported uncertainty. The small pipe examples and kernel draws in the lesson are constructed mathematical examples, separate from the measured CO₂.
- Offline execution: both programs use local arrays or this CSV; neither downloads data when run.
- Attribution: NOAA Global Monitoring Laboratory, Boulder, Colorado, Carbon Cycle Greenhouse Gases group, with the source link and retrieval date above. The public-domain notice permits use of US government material absent another annotation. NOAA does not endorse these instructional models, and the derived forecasts are not official NOAA products.

Evaluation protocol: 1990–1995 train, 1996–1997 development, 1998–1999 final test. The kernel family is selected by development MAE, then the same family is refitted on the first 96 observations and evaluated once on the test period. The seasonal-naive baseline repeats 1997's monthly values into both future years; it does not use observed 1998 values to predict 1999.

The lesson's interactive forecast conditions on longer runs of observed months while keeping the kernel settings fitted on 1990–1995. Those forecasts are explorations of already-seen history, separate from the refitted final-test model.
