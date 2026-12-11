# Streaming & Server-Sent Events: programs

Every program runs on one machine with local sockets; nothing is downloaded and no model is needed. The "model" in each server is a fixed list of tokens on a timer, so you can see exactly what the HTTP layers around a real engine do.

| File | What it does | Needs |
| --- | --- | --- |
| `sse_parser.py` | An incremental Server-Sent Events parser that follows the WHATWG rules, run on byte sequences that break naive parsers. | Python 3.9+ |
| `stream_server.py` | A streaming server on `asyncio` streams: event ids, a reconnection delay, keep-alive comments, resumption from `Last-Event-ID`, cancellation of abandoned generations and a send timeout for stalled readers. Imported by the demos. | Python 3.11+ |
| `stream_demo.py` | Four runs against that server: client-side TTFT and gaps, drop and resume, abandon and cancel, a stalled reader. | Python 3.11+ |
| `proxy_demo.py` | A small proxy between server and client that can buffer, honour `X-Accel-Buffering`, or close idle connections. | Python 3.11+ |
| `starlette_stream.py` | The same stream with Starlette's `StreamingResponse` under uvicorn, read with httpx, plus a `GZipMiddleware` check. | `starlette`, `uvicorn`, `httpx` |
| `sse_client.mjs` | A browser-style client in JavaScript: `fetch`, a stream reader, a streaming `TextDecoder`, the same parsing rules and `AbortController`. | Node.js 18+ |
| `delivery_model.py` | The arithmetic behind the lesson's two labs (flush and proxy buffering; keep-alive and idle timeout). | Python 3.9+ |

Each `*-output.txt` file is the standard output of one run on Windows 11 with Python 3.12.8, Starlette 1.6.0, uvicorn 0.52.4, httpx 0.28.1 and Node.js 22.18.0. Times are wall-clock milliseconds and change from run to run. Event counts and ids do not, with one exception: how many tokens an abandoned generation produced before it was cancelled (`stream_demo.py`, run 3) depends on timing.

Run from this folder:

```sh
python sse_parser.py
python stream_demo.py
python proxy_demo.py
python starlette_stream.py
python delivery_model.py
node sse_client.mjs
```

`stream_demo.py` and `proxy_demo.py` import `sse_parser.py` and `stream_server.py`, so keep the files together. See `data-provenance.md` for where every number in the lesson comes from.
