# Observability programmes

Python 3.10 or later; the eight programmes use only the standard library. Keep all files in one folder and run each from that folder:

```
python trace_request.py
python serving_metrics.py
python latency_histogram.py
python sampling.py
python safe_logging.py
python eval_uncertainty.py
python drift.py
python burn_rate.py
```

| File | What it shows |
| --- | --- |
| `trace_request.py` | A tracer written from scratch: one chat request with a tool call traced through gateway, engine and evaluation worker, with W3C trace and span IDs, `traceparent` headers, TTFT and TPOT per model call, and a log line joined to its span. |
| `serving_metrics.py` | Ten simulated minutes of traffic summarised as a dashboard would: rates, TTFT and TPOT percentiles, queue depth, token throughput, goodput, finish reasons, refusals and cost per request with prompt-cache prices. |
| `latency_histogram.py` | Exact percentiles against Prometheus-style estimates from three bucket layouts; the share within a 1 s target from one bucket; why averaging two replicas' p95 is wrong and summing their buckets is right. |
| `sampling.py` | Head and tail sampling on 200,000 simulated traces: what each keeps, and storage per day. |
| `safe_logging.py` | Structured log records with trace IDs, prompt and answer text sampled by trace ID, redacted before writing and capped in length. The redaction patterns are a small placeholder, not a complete personal-data detector. |
| `eval_uncertainty.py` | Pass rates of two models from 10 and 1,000 graded answers with Wilson intervals; answers needed to detect a difference; the cost of a judge model. |
| `drift.py` | Answer-length drift: why unsmoothed KL fails on empty bins, the population stability index with smoothing, a threshold calibrated on 300 days without drift, and a fourteen-day run. |
| `burn_rate.py` | Multiwindow, multi-burn-rate alerts on a TTFT objective during simulated incidents. |
| `prometheus_bridge.py` | The metrics with the `prometheus_client` library (`pip install prometheus-client`). Written from the library's documentation and not run. |
| `otel_bridge.py` | The traced request with the OpenTelemetry SDK (`pip install opentelemetry-sdk`). Written from the SDK's documentation and not run. |
| `configs/collector-tail-sampling.yaml` | An OpenTelemetry Collector tail-sampling configuration. Not run. |
| `configs/ttft-slo-rules.yaml` | Prometheus recording and alerting rules for the TTFT objective. Not run. |

Each `*.py.stdout.txt` file is the output of one run with Python 3.12.8 on Windows. Every programme is seeded or scripted, so a rerun prints the same output. `drift.py` takes a few seconds; the others finish in about a second.
