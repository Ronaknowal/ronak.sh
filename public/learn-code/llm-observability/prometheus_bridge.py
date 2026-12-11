"""The same serving metrics with the prometheus_client library (pip install prometheus-client).

A Histogram keeps cumulative bucket counts plus _sum and _count; a Counter only goes up; a
Gauge is a current value. Labels become separate time series, so only low-cardinality
values (model, finish reason, status) are used as labels. Run it, then read
http://localhost:8000/metrics to see the exposition text Prometheus scrapes.
"""
import random
import time

from prometheus_client import Counter, Gauge, Histogram, start_http_server

from latency_histogram import LAYOUTS, simulate_ttft

TTFT_BUCKETS = [b for b in LAYOUTS["fitted to this service"] if b != float("inf")]  # +Inf is added automatically

ttft = Histogram("llm_time_to_first_token_seconds", "Time to first token", ["model"], buckets=TTFT_BUCKETS)
tokens = Counter("llm_output_tokens", "Output tokens generated", ["model"])  # exposed as llm_output_tokens_total
finished = Counter("llm_requests_finished", "Finished requests", ["model", "finish_reason"])
waiting = Gauge("llm_requests_waiting", "Requests waiting in the queue", ["model"])

if __name__ == "__main__":
    start_http_server(8000)
    rng = random.Random(1)
    for value in simulate_ttft(2000, seed=11):
        ttft.labels(model="assistant-small").observe(value)
        tokens.labels(model="assistant-small").inc(rng.randint(50, 400))
        finished.labels(model="assistant-small", finish_reason="stop").inc()
    waiting.labels(model="assistant-small").set(3)
    print("serving /metrics on port 8000; press Ctrl+C to stop")
    while True:
        time.sleep(60)
