"""The same gateway checks behind an ordinary ASGI web framework.

Starlette supplies routing, request parsing, response headers and streaming;
the quota rule is the TokenBucket class from serving_stack.py. The model
is still a placeholder generator, so the program runs on any laptop.

httpx.ASGITransport calls the app in-process. It collects the whole response
body before returning it, so this run checks the protocol (status codes,
headers, event framing), not streaming timing. To watch events arrive one by
one, serve `app` with an ASGI server, for example `uvicorn starlette_gateway:app`,
and read it with `curl -N`.
"""
import asyncio
import json
import math

import httpx
from starlette.applications import Starlette
from starlette.responses import JSONResponse, PlainTextResponse, StreamingResponse
from starlette.routing import Route

from serving_stack import Clock, TokenBucket

CLOCK = Clock()                                   # frozen at 0: no refill during the run
KEYS = {"key-a": "team-a"}
BUCKETS = {"team-a": TokenBucket(1000, 200, CLOCK)}
MAX_CONTEXT = 4096
METRICS = {"accepted": 0, "rejected_400": 0, "rejected_401": 0, "rejected_429": 0}


def error(code, message, headers=None):
    METRICS[f"rejected_{code}"] += 1
    return JSONResponse({"error": message}, status_code=code, headers=headers)


async def placeholder_tokens(n):
    for i in range(n):
        await asyncio.sleep(0)                    # a real worker would await the model here
        yield f"t{i}"


async def completions(request):
    auth = request.headers.get("authorization", "")
    tenant = KEYS.get(auth.removeprefix("Bearer "))
    if tenant is None:
        return error(401, "unknown API key")
    body = await request.json()
    prompt, max_tokens = body.get("prompt_tokens", 0), body.get("max_tokens", 0)
    if prompt <= 0 or max_tokens <= 0 or prompt + max_tokens > MAX_CONTEXT:
        return error(400, "prompt_tokens and max_tokens must be positive and fit the context")
    wait = BUCKETS[tenant].charge(prompt + max_tokens)
    if wait == math.inf:
        return error(400, "larger than the tenant's burst allowance")
    if wait:
        return error(429, "token quota exhausted", {"Retry-After": str(math.ceil(wait))})
    METRICS["accepted"] += 1

    async def events():                           # Server-Sent Events framing
        async for token in placeholder_tokens(max_tokens):
            yield f"data: {json.dumps({'token': token})}\n\n"
        yield "data: [DONE]\n\n"
    return StreamingResponse(events(), media_type="text/event-stream")


async def metrics(request):
    return PlainTextResponse("".join(f"{k} {v}\n" for k, v in METRICS.items()))


app = Starlette(routes=[Route("/v1/completions", completions, methods=["POST"]),
                        Route("/metrics", metrics)])


async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://gateway") as client:
        calls = [("key-a", 300, 4), ("key-x", 300, 4), ("key-a", 5000, 4),
                 ("key-a", 600, 4), ("key-a", 200, 4), ("key-a", 1, 2000)]
        for key, prompt, max_tokens in calls:
            response = await client.post(
                "/v1/completions", headers={"authorization": f"Bearer {key}"},
                json={"prompt_tokens": prompt, "max_tokens": max_tokens})
            print(f"{key} prompt={prompt} max_tokens={max_tokens} -> {response.status_code}"
                  f" {response.headers['content-type']}")
            if response.status_code == 200:
                for line in response.text.splitlines():
                    if line:
                        print("   ", line)
            else:
                retry = response.headers.get("retry-after")
                print("   ", response.json()["error"] + (f"; Retry-After: {retry}" if retry else ""))
        print((await client.get("/metrics")).text, end="")


if __name__ == "__main__":
    asyncio.run(main())
