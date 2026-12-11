"""The same stream through ordinary libraries: Starlette's StreamingResponse served by
uvicorn, read with httpx. Runs a real server on a free local port.

Checks four things: the bytes uvicorn puts on the wire, client-side TTFT and gaps,
what the server's generator sees when the client leaves, and whether GZipMiddleware
compresses the stream.
"""
import asyncio
import json
import socket
import statistics
import sys
import time

import httpx
import starlette
import uvicorn
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.responses import JSONResponse, StreamingResponse
from starlette.routing import Route

from sse_parser import SSEParser
from stream_server import ANSWER

log = []


async def tokens(request):
    """One SSE event per token, then a named done event."""
    sent = 0
    try:
        await asyncio.sleep(0.3)                              # queueing and prefill
        for n, token in enumerate(ANSWER, start=1):
            yield f"id: {n}\ndata: {json.dumps({'delta': token}, ensure_ascii=False)}\n\n"
            sent = n
            await asyncio.sleep(0.04)
        yield 'event: done\ndata: {"finish_reason":"stop"}\n\n'
    except BaseException as exc:                              # how the generator learns of a disconnect
        log.append((time.perf_counter(), f"generator stopped after token {sent}: {type(exc).__name__}"))
        raise


async def stream(request):
    log.append((time.perf_counter(), f"ASGI spec_version {request.scope['asgi'].get('spec_version')}"))
    return StreamingResponse(tokens(request), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


async def report(request):
    return JSONResponse({"rows": ["x" * 40] * 50})           # an ordinary, compressible body


app = Starlette(routes=[Route("/stream", stream), Route("/report", report)],
                middleware=[Middleware(GZipMiddleware, minimum_size=500)])


async def raw_bytes(port):
    """Read the first bytes off the socket, before any HTTP library interprets them."""
    reader, writer = await asyncio.open_connection("127.0.0.1", port)
    writer.write(b"GET /stream HTTP/1.1\r\nHost: localhost\r\n\r\n")
    data = b""
    while data.count(b"\n\n") < 2:
        data += await reader.read(4096)
    writer.close()
    return data


async def main():
    sys.stdout.reconfigure(encoding="utf-8")
    print(f"Python {sys.version.split()[0]}, Starlette {starlette.__version__}, "
          f"uvicorn {uvicorn.__version__}, httpx {httpx.__version__}")
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    server = uvicorn.Server(uvicorn.Config(app, log_level="warning"))
    serving = asyncio.create_task(server.serve(sockets=[sock]))
    while not server.started:
        await asyncio.sleep(0.01)

    print("\n1. the first bytes uvicorn sends")
    for line in (await raw_bytes(port)).split(b"\r\n"):
        print("  ", line)

    async with httpx.AsyncClient(base_url=f"http://127.0.0.1:{port}", timeout=10) as client:
        print("\n2. read with httpx, timed at the client")
        parser, arrivals = SSEParser(), []
        sent = time.perf_counter()
        async with client.stream("GET", "/stream") as response:
            print("   status", response.status_code, response.headers["content-type"],
                  "| transfer-encoding:", response.headers.get("transfer-encoding"))
            async for chunk in response.aiter_raw():
                for event in parser.feed(chunk):
                    arrivals.append(time.perf_counter())
        token_times = arrivals[:-1]
        gaps = [(b - a) * 1000 for a, b in zip(token_times, token_times[1:])]
        print(f"   {len(arrivals)} events; TTFT {(token_times[0] - sent) * 1000:.0f} ms; "
              f"median gap {statistics.median(gaps):.1f} ms, largest {max(gaps):.1f} ms")

        print("\n3. leave after 3 events")
        async with client.stream("GET", "/stream") as response:
            parser, seen = SSEParser(), 0
            async for chunk in response.aiter_raw():
                seen += len(parser.feed(chunk))
                if seen >= 3:
                    left = time.perf_counter()
                    break                                     # closes the connection
        await asyncio.sleep(0.5)
        print("  ", log[-2][1])
        stopped, message = log[-1]
        print(f"   {message}, {(stopped - left) * 1000:.0f} ms after the client left")

        print("\n4. GZipMiddleware with Accept-Encoding: gzip")
        for path in ("/report", "/stream"):
            async with client.stream("GET", path, headers={"Accept-Encoding": "gzip"}) as response:
                await response.aread()
                print(f"   {path}: content-type {response.headers['content-type']}, "
                      f"content-encoding {response.headers.get('content-encoding')}")

    server.should_exit = True
    await serving


if __name__ == "__main__":
    asyncio.run(main())
