# Inference System Architecture: programs

Six small Python programs that go with the lesson. Each one prints a short
report; the matching `*-output.txt` file is the output of a run on Python
3.12.8 (Windows), Starlette 1.6.0 and httpx 0.28.1.

| File | What it shows | Needs |
| --- | --- | --- |
| `latency_budget.py` | One request's time to first token and end-to-end time, then the same request as arrivals rise (Little's law for batch occupancy, Erlang C for waiting) | standard library |
| `serving_stack.py` | A gateway, router, batching workers and a streaming relay with bounded buffers, on a virtual clock | standard library |
| `starlette_gateway.py` | The same gateway checks as an HTTP service with Server-Sent Events, called in-process with httpx | `starlette`, `httpx`; imports `serving_stack.py` |
| `availability.py` | Availability of tiers in series and of a tier built from replicas | standard library |
| `retry_storm.py` | Offered load during a capacity dip when clients retry at once, back off with jitter, or keep a retry budget | standard library |
| `warmup.py` | A restarted worker joining a busy pool, with and without an admission ramp | standard library |

## Run

Keep the files in one folder (`starlette_gateway.py` imports `serving_stack.py`)
and run any program with Python 3.10 or later:

```sh
python latency_budget.py
python -m pip install starlette httpx   # only for starlette_gateway.py
python starlette_gateway.py
```

The programs are deterministic: the virtual clocks and the seeded random
generator in `retry_storm.py` give the same output on every run.

`starlette_gateway.py` calls the app through `httpx.ASGITransport`, which
collects the whole response before returning it. To watch the event stream
arrive token by token, serve it with an ASGI server, for example
`python -m pip install uvicorn`, then `uvicorn starlette_gateway:app` and
`curl -N -X POST localhost:8000/v1/completions -H "authorization: Bearer key-a" -d "{\"prompt_tokens\": 300, \"max_tokens\": 4}"`.

See `data-provenance.md` for where every number comes from.
