# Where the numbers come from

## Prices and measurements (read on 9 December 2026)

Every input is in `tco_inputs.json` with its source. In brief:

- **API price.** DeepInfra's pricing page lists Llama-3.3-70B-Instruct-Turbo at $0.10 per
  million input tokens and $0.32 per million output tokens.
- **GPU rental.** The Vantage page for the AWS instance p5.48xlarge (8 × H100), compiled
  from AWS's price list, shows $55.040 an hour on demand, $28.865 spot and $23.777 for
  3-year reserved. Vantage does not say which payment option its 3-year figure uses.
  AWS's own Capacity Blocks page lists p5.48xlarge in US East (N. Virginia) at $47.757 an
  hour. Spot prices change by the hour and by availability zone; the value used is one
  reading.
- **Server price.** Exxact lists its TensorEX 8U HGX H100 server (8 × H100 SXM5) at a
  starting price of $319,924. NVIDIA publishes no list price; real quotes vary with
  configuration and volume.
- **Node speed.** MLPerf Inference v4.1, Llama 2 70B, offline scenario: the NVIDIA DGX H100 system processed
  24,525 tokens per second across 8 GPUs (result 4.1-0043), as reported on Microsoft's
  Azure HPC blog on 31 March 2025. MLPerf runs a tuned software stack on its own prompt
  set (OpenOrca, prompts and outputs of up to 1,024 tokens).
- **Power.** NVIDIA's DGX H100 user guide gives 10.2 kW maximum input power. The model
  charges that maximum every hour, which overstates power for a server that is not at
  full load.
- **PUE.** 1.54, the average in the Uptime Institute's 2025 survey, as reported by
  mgrid.org on 1 October 2025.
- **Electricity.** US EIA, Electric Power Monthly table 5.6.A, September 2026
  (preliminary): 9.52 cents per kWh for industrial customers, 14.27 for commercial.
- **Engineers.** US BLS: median annual wage for software developers $135,980 (May 2025).
  BLS Employer Costs for Employee Compensation, June 2026: wages and salaries are 70.0% of
  compensation in private industry, so the model divides the wage by 0.70.
- **Useful life.** Five years, the life Amazon set for a subset of its servers from
  January 2025, as reported by The Register on 7 February 2025.

## Assumptions (not measurements)

- One prompt token per generated token.
- A node delivers 60% of the benchmark rate (`achieved_fraction`).
- 1.5 engineers run a self-hosted service.
- A month is 730 hours.
- An always-on service keeps at least one node.

`sensitivity.py` moves the prompt-token ratio, the delivered share and the number of
engineers across a range, together with the API price, server price, useful life,
electricity price, PUE and volume. It does not move the 730-hour month or the
always-on rule.

## Demand trace (constructed)

`reserve_mix.py` builds 30 days of hourly demand starting on a Monday: a daily shape that
peaks at 14:00 (a Gaussian bump on a floor of 18% of the peak), weekends at 45% of the
weekday level, and multiplicative noise with a standard deviation of 8% from NumPy's
`default_rng(11)`. The weekday peak is set to what 9 nodes serve at the planned rate.
Hourly node counts for a real LLM service are not openly published, so the trace stands
in for one; replace `demand_trace()` with your own hourly measurements.
