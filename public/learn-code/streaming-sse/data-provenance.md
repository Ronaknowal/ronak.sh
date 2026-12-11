# Where the numbers come from

## Measured on one machine

These come from running the programs in this folder on Windows 11 with Python 3.12.8, Starlette 1.6.0, uvicorn 0.52.4, httpx 0.28.1 and Node.js 22.18.0, over local sockets (127.0.0.1). They describe that run, not a hosted API or a production network.

- Time to first token, gaps between events and the moment of each read: `stream_demo-output.txt`, `proxy_demo-output.txt`, `starlette_stream-output.txt`, `sse_client-output.txt`. The servers sleep 40 ms (20 ms in `proxy_demo.py`) between tokens; the measured gaps are longer because each sleep on this machine overshoots, which is why the lesson measures at the client.
- How many bytes the sockets and asyncio's write buffer took in before the server's write had to wait (146,080 bytes in the stalled-reader run, of which asyncio's buffer held a little over the 4,096-byte limit the server sets): `stream_demo-output.txt`, run 4. This depends on the operating system and its socket buffer settings.
- How many tokens an abandoned generation produced before it was cancelled (`stream_demo-output.txt`, run 3) depends on timing and changes from run to run; the grace period, not the count, is the point.
- What Starlette's generator sees when the client leaves, and whether `GZipMiddleware` compresses `text/event-stream`: `starlette_stream-output.txt`.

## Declared numbers in models

The two labs use `delivery_model.py` (and the same rules in the page's JavaScript):

- Flush lab: 40 tokens, the first at 400 ms, then one every 30 ms; 40 ms from proxy to reader; each event 150 bytes plus 5 bytes per token. These are planning numbers chosen to look like a chat answer, not measurements.
- Idle lab: 10 tokens from 0.5 s, 0.05 s apart, then a silent stretch you choose, then 20 more tokens. A connection closes when it has carried no byte for the whole idle timeout.

The opening drawing's answer (first token at 0.4 s, 600 tokens 30 ms apart) is also a declared example.

## From documentation

Defaults and limits quoted in the lesson come from the documents listed under Technical references, checked on 9 December 2026: the WHATWG HTML standard (server-sent events), nginx's proxy module documentation (proxy_buffering, proxy_buffer_size, proxy_read_timeout), AWS documentation for Application Load Balancer idle timeouts and Lambda response streaming, MDN on EventSource and Access-Control-Max-Age, RFC 9112 and RFC 9113, and the OpenAI and Anthropic streaming documentation. Product defaults change; check the current documentation of the product you run.

The response-time limits of 0.1 s, 1 s and 10 s are from Jakob Nielsen's 1993 summary, which cites Miller (1968) and Card et al. (1991).
