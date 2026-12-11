# Where the data comes from

## Azure LLM inference trace (real)

`azure-llm-conversation-2023.csv` is the conversation file of Microsoft's
[Azure LLM inference trace 2023](https://github.com/Azure/AzurePublicDataset/blob/master/AzureLLMInferenceDataset2023.md),
published in the Azure Public Dataset repository and described in Patel et al.,
"Splitwise: Efficient generative LLM inference using phase splitting" (ISCA 2024).

- Licence: Creative Commons Attribution 4.0 (`AZURE-DATA-LICENSE.txt`). The file is
  unchanged.
- Version: repository commit `215becdacba1ce682c7368642ce97d5a332de7a6`, file SHA-256
  `2f1e5b666d4e3055fdbba98598ce2ec307767b9064e03e2fa46676dbcc7d0bf8`, 19,366 requests.
- Columns: `TIMESTAMP` (arrival time), `ContextTokens` (prompt tokens),
  `GeneratedTokens` (output tokens). There are no latency, GPU or text columns.
- The dataset description says the traces were collected on 11 November 2023, but the
  timestamps in this file run from 2023-11-16 18:15:46 to 19:14:08. The lesson uses the
  timestamps as they are.
- `trace_replay.py` adds prompt and generated tokens per minute from the first request and
  drops the final minute, which the trace ends part-way through, leaving 58 full minutes.

What the trace does not tell us: how many GPUs served it, how fast, or with which model.
The replica capacity of 1.5 thousand tokens per second used to replay it is an assumption.

## Three-day demand (constructed)

`fleet_model.demand_trace()` builds three days of per-minute demand from a stated daily
shape (straight lines between chosen points, including a surge at 09:00), 4% growth per
day, random variation from a seeded 32-bit generator (seed 7) of up to about 12%, and a
burst of 9 thousand tokens per second from 14:20 to 15:20 on day 3 only. It is designed
to show a repeating ramp and a one-off event; it is not a measured service.

## Other inputs

The in-flight requests in `spot_drain.py`, the metric readings in `hpa_rule.py`, and all
prices and load times in `capacity_rule.py` are constructed for the worked examples.
