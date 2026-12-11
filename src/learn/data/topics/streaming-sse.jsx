import { Prose, H2, H3, CodeBlock } from '../../components/content';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { useCodeDownload } from '../../components/content/LessonCodeDownloads.jsx';
import { LessonIntro, LessonTable } from '../../components/lesson-labs/LessonElements.jsx';
import {
  WaitVersusStream, WireBytes, Utf8Split, ProviderFrames, DeliveryPath, CancelSequence, ResumeSequence,
  Transports, ConnectionSlots,
} from '../../components/lesson-labs/streaming-sse/StreamFigures.jsx';
import { FlushLab, IdleLab } from '../../components/lesson-labs/streaming-sse/StreamLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/streaming-sse/streaming-sse.css';

const CODE = '/learn-code/streaming-sse/';
const lesson = (id, text, anchor = '') => <a href={`/learn/path/full-curriculum/${id}?module=large-language-models${anchor ? '#' + anchor : ''}`}>{text}</a>;
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} filename={file} title={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="text" filename={file} title={file} />;

function SupportingFile({ file, title }) {
  useCodeDownload({ filename: file, kind: 'asset', downloadUrl: CODE + file, title });
  return null;
}

const NGINX = `# A location that proxies a streaming route. Directive names and defaults
# are from nginx's proxy module documentation; adjust the numbers to your service.
location /v1/ {
    proxy_pass http://app_servers;
    proxy_buffering off;        # pass bytes on as they arrive (default: on)
    proxy_read_timeout 300s;    # longest silence allowed between two reads (default: 60s)
    gzip off;                   # never compress the event stream
}`;

const EVENTSOURCE = `// In a browser page. EventSource sends a GET with no body and no custom headers,
// reconnects by itself and sends Last-Event-ID when it does.
const output = document.querySelector('#answer');
const source = new EventSource('/generations/g1/events');
source.onmessage = event => { output.textContent += JSON.parse(event.data).delta; };
source.addEventListener('done', () => source.close());  // without this it reconnects forever
source.onerror = () => console.log('connection lost; readyState', source.readyState);`;

const RECONNECT_SOLUTION = `"""A client that resumes after every dropped connection, behind run 4's idle-timeout proxy."""
import asyncio

from proxy_demo import Proxy
from sse_parser import SSEParser
from stream_server import ANSWER, StreamServer


async def follow(port, gid):
    parser, text, connections = SSEParser(), [], 0
    while True:
        connections += 1
        reader, writer = await asyncio.open_connection("127.0.0.1", port)
        resume = f"Last-Event-ID: {parser.last_event_id}\\r\\n" if parser.last_event_id else ""
        writer.write(f"GET /generations/{gid}/events HTTP/1.1\\r\\nHost: localhost\\r\\n{resume}\\r\\n".encode())
        await reader.readuntil(b"\\r\\n\\r\\n")
        while chunk := await reader.read(65536):
            for event in parser.feed(chunk):
                if event.type == "done":
                    writer.close()
                    return text, connections
                text.append(event.data)
        writer.close()
        wait = (parser.retry_ms or 1000) / 1000
        print(f"connection {connections} dropped after id {parser.last_event_id}; retry in {wait} s")
        await asyncio.sleep(wait)


async def main():
    server = StreamServer(first_delay=0.3, tpot=0.02, tokens=ANSWER, pause_after=4, pause=2.0,
                          grace=5.0, log=lambda line: None)
    proxy = Proxy(await server.start(), idle_timeout=1.0)
    _, port = await proxy.start()
    text, connections = await follow(port, "c1")
    print(f"{len(text)} token events over {connections} connections")


asyncio.run(main())`;

const RECONNECT_TRACE = `connection 1 dropped after id c1:4; retry in 1.0 s
16 token events over 2 connections`;

function StreamingLesson() {
  return <div className="lesson-flow ss-lesson">
    <SupportingFile file="README.md" title="Setup and file guide" />
    <SupportingFile file="data-provenance.md" title="Where every number comes from" />

    <LessonIntro exampleKind="Python standard library, Starlette, uvicorn, httpx and browser JavaScript">{'A support assistant streams its answers smoothly on a laptop at home. Behind the company network the same answers appear after a long blank pause, all at once, and long answers that stop to call a tool sometimes end halfway. The model, the server code and the tokens are identical. What differs is everything the bytes cross on the way to the reader, and how the client and server read and write them.'}</LessonIntro>

    <Prose opening="summary">{'This lesson follows generated tokens from the engine to the screen. It draws the bytes of a Server-Sent Events stream, parses them correctly when the network cuts them in awkward places, and shows how two large APIs frame an answer. Then it builds a streaming server from sockets, measures time to first token at the client, and puts proxies, timeouts, slow readers, cancellation and reconnection on the path one at a time, each with a run you can repeat.'}</Prose>

    <Prose opening="route">{'For a first pass, read sections 1–4, 7, 8 and 11, then the summary. Sections 5, 6, 9, 10 and 12 build and measure the server and client in code. The lesson assumes the request path and the times to first token and per output token from '}{lesson('inference-system-architecture-end-to-end', 'Inference System Architecture', '2-time-one-request-ttft-and-tpot')}{', and its stream relay and per-client buffers ('}{lesson('inference-system-architecture-end-to-end', 'section 9', '9-streams-need-bounded-buffers')}{'). Each idea borrowed from there is restated where it is used.'}</Prose>

    <H2>{'1. Why stream at all'}</H2>

    <Prose>{'A model writes an answer one token at a time: one decode step of the engine produces one token. What does the reader experience if the server waits for the last token before sending anything? The drawing puts the same 600-token answer on one time axis twice. The engine produces the first token at 0.4 s and then one every 30 ms.'}</Prose>

    <WaitVersusStream />

    <Prose>{'In the upper row nothing reaches the screen until the whole answer exists, at 0.4 + 599 × 0.03 = 18.37 s. In the lower row the first token appears at 0.4 s and the rest follow at reading pace. The total time is the same; the wait the person sits through is not. The dashed lines mark two of the classic response-time limits summarised by Jakob Nielsen from Miller (1968) and Card and colleagues (1991): about 1 s keeps a person\'s flow of thought, and beyond about 10 s attention wanders to something else. A streamed answer crosses the first line with text already on screen.'}</Prose>

    <Prose>{'That first moment has a name. The '}<strong>{'time to first token'}</strong>{' (TTFT) is the time from sending the request to receiving the first token, measured at the client; it includes waiting for a batch slot and the prefill pass that reads the whole prompt. The gap between later tokens is the '}<strong>{'time per output token'}</strong>{' (TPOT). '}{lesson('inference-system-architecture-end-to-end', 'Inference System Architecture', '2-time-one-request-ttft-and-tpot')}{' derives both; here they become things to measure at the receiving end, in section 6.'}</Prose>

    <Prose>{'Streaming also lets a person stop early. Someone who sees in the first few words that the answer is in the wrong language, or about the wrong file, closes it. A server that notices the closed connection can stop the generation, and the engine can give its batch slot and KV-cache blocks to another request (the slot reuse of '}{lesson('continuous-batching-pagedattention', 'Continuous Batching & PagedAttention', '3-refill-the-empty-slot')}{'). Without streaming the server would finish and discard the answer. So cancellation is a resource matter as well as a convenience; section 10 builds it.'}</Prose>

    <Prose>{'Streaming has a cost too. A check on the finished answer cannot run before the first words are shown; OpenAI\'s streaming guide says plainly that streaming makes moderation harder, since its moderation scores arrive only once the full output exists. '}{lesson('guardrails-input-output-filtering-safety-layers', 'Guardrails, Input/Output Filtering & Safety Layers')}{' covers checking a stream as it passes.'}</Prose>

    <H2>{'2. The bytes on the wire'}</H2>

    <Prose>{'What does a streamed answer look like as bytes? Server-Sent Events (SSE), defined in section 9.2 of the WHATWG HTML standard, is an ordinary HTTP response with content type '}<code>{'text/event-stream'}</code>{' that the server keeps writing to. Its body is UTF-8 text made of lines. The drawing shows twelve lines of such a body, numbered on the left, and what a parser makes of each block of lines.'}</Prose>

    <WireBytes />

    <Prose>{'Read it from the top. A line ends with a line feed (LF), a carriage return followed by a line feed (CR LF), or a lone carriage return; lines 8 to 12 use CR LF and parse exactly like the others. Most lines are '}<strong>{'fields'}</strong>{': a name, a colon, and a value. If the value starts with a space, exactly one space is removed, which is why '}<code>{'data: Hello'}</code>{' and '}<code>{'data:Hello'}</code>{' both carry '}<code>{'Hello'}</code>{', while '}<code>{'data:  Hello'}</code>{' with two spaces carries '}<code>{' Hello'}</code>{'. A line with no colon is a field name with an empty value. A line that starts with a colon, like line 6, is a '}<strong>{'comment'}</strong>{' and is ignored completely.'}</Prose>

    <Prose>{'Nothing is delivered until a '}<strong>{'blank line'}</strong>{'. Lines 3 and 4 only fill buffers; the blank line 5 dispatches them as one event. The standard defines four field names, and anything else is ignored:'}</Prose>

    <LessonTable caption="The four fields of an event stream" headers={['Field', 'What the parser does', 'In the drawing']} rows={[
      ['data', 'appends the value and a line feed to the data buffer; at dispatch the final line feed is removed', 'lines 10 and 11 join as "line one", LF, "line two"'],
      ['event', 'sets the event type; without it the type is "message"', 'line 8 makes the last event of type done'],
      ['id', 'sets the last event ID, unless the value contains a NULL character; it persists until changed', 'lines 3 and 9'],
      ['retry', 'if the value is only ASCII digits, sets the reconnection delay in milliseconds', 'line 1 sets 3000 ms'],
    ]} />

    <Prose>{'Two rules in the dispatch step matter later. If the data buffer is empty when a blank line arrives, no event fires: the retry block (lines 1–2) and the comment block (lines 6–7) dispatch nothing. That is what makes comments safe to send as keep-alive traffic in section 8. And the last event ID survives across events: line 9 changes it to 8, but if a later event had no id line it would still carry 8. An '}<code>{'id'}</code>{' field with an empty value (a bare '}<code>{'id'}</code>{' line, or '}<code>{'id:'}</code>{') resets it to empty. A browser that reconnects sends the last event ID back in a '}<code>{'Last-Event-ID'}</code>{' request header, but only when it is not empty; this is the basis of resumption in section 11. At the end of the stream, a half-built event without its blank line is thrown away.'}</Prose>

    <Prose>{'Browsers parse this format for you through '}<code>{'EventSource'}</code>{'. Its constructor takes only a URL and a '}<code>{'withCredentials'}</code>{' flag, so it always makes a GET request with no body and no custom headers. Chat APIs take a prompt in a POST body and an API key in a header, so browser clients for them read the response with '}<code>{'fetch'}</code>{' and parse it themselves, which is what section 3 builds. '}<code>{'EventSource'}</code>{' still fits a stream you can name by URL, such as a generation that was created by an earlier POST:'}</Prose>

    <CodeBlock language="javascript" filename="eventsource-example.js">{EVENTSOURCE}</CodeBlock>

    <Prose>{'The last line but one matters. When the server ends the response normally, '}<code>{'EventSource'}</code>{' treats it like a dropped connection and reconnects after the retry delay. A client that has seen the final event must close the source, or the server must answer the reconnect with status 204, which the standard names as the way to tell a client to stop. Any status other than 200, or any content type other than '}<code>{'text/event-stream'}</code>{', also makes '}<code>{'EventSource'}</code>{' give up instead of reconnecting.'}</Prose>

    <H2>{'3. Parse it as it arrives'}</H2>

    <Prose>{'The network does not deliver events; it delivers reads of whatever bytes have arrived. A read can end in the middle of a line, between the CR and the LF of one line end, or in the middle of a character. How should a parser cope? The drawing takes one event, '}<code>{'data: 你好'}</code>{' and a blank line, and cuts its bytes into three reads. Each Chinese character takes three bytes in UTF-8; the first read ends after the first byte of 你, the second after the first byte of 好.'}</Prose>

    <Utf8Split />

    <Prose>{'Decode each read on its own and every cut character becomes U+FFFD replacement characters, shown as �: three in the second read alone. The damage is permanent: the replacement characters are now part of the text. One decoder that lives for the whole stream does better. Given read 1 it returns '}<code>{'data: '}</code>{' and keeps byte e4; given read 2 it completes 你 and keeps e5; given read 3 it completes 好. The rule is to decode the stream once, incrementally, before splitting lines, and never to decode chunk by chunk. A tokenizer can produce the same problem one level up: a byte-level tokenizer may emit one character as two tokens ('}{lesson('byte-level-tokenization-token-free-models', 'Byte-Level Tokenization')}{'), so a server that turns each token\'s bytes into text on its own can write a replacement character into the stream itself.'}</Prose>

    <Prose>{'The line rules have the same shape. A parser keeps the text after the last line end for the next read, and remembers when a read ended with CR, so that an LF at the start of the next read completes the same line end instead of making a blank line and a spurious dispatch. '}<code>{'sse_parser.py'}</code>{' implements the standard\'s algorithm this way.'}</Prose>

    <Program file="sse_parser.py" />

    <Prose>{'Read it against the drawing of section 2. '}<code>{'feed'}</code>{' decodes each read with one incremental decoder and hands whole lines to '}<code>{'_line'}</code>{'; '}<code>{'_skip_lf'}</code>{' handles a CR LF cut between reads. '}<code>{'_line'}</code>{' ignores comments, splits at the first colon, removes one space and fills the buffers. '}<code>{'_dispatch'}</code>{' copies the id buffer, returns nothing when the data buffer is empty, and otherwise removes the final line feed. Each byte is handled a constant number of times, so parsing is linear in the stream\'s length, and the parser keeps only the unfinished line and the current event\'s buffers.'}</Prose>

    <Output file="sse_parser-output.txt" />

    <Prose>{'The first two runs cut 你好 at the drawing\'s places and at one other place: decoding each piece alone gives replacement characters both times, the incremental parser gives 你好 both times. The rest are the cases that broke naive parsers. Two spaces keep one. Two data lines are joined by a line feed, not run together. A CR LF cut between CR and LF yields one event. A comment-only block and a retry block yield no event, while the retry block still sets the delay to 3000 ms and the id to 41. An unfinished event at the end is dropped.'}</Prose>

    <Prose>{'In a browser the same work is done by '}<code>{'fetch'}</code>{', a stream reader and a '}<code>{'TextDecoder'}</code>{' called with '}<code>{'{ stream: true }'}</code>{', which is the incremental decoder. '}<code>{'sse_client.mjs'}</code>{' does exactly that in Node.js, whose '}<code>{'fetch'}</code>{' and streams follow the browser\'s. Its local server deliberately writes every event in two pieces, cut at byte 25; for two of the tokens that cut falls inside a three-byte character.'}</Prose>

    <Program file="sse_client.mjs" language="javascript" />

    <Output file="sse_client-output.txt" />

    <Prose>{'Two of the network reads really did end inside a character, and the text still came out whole because the decoder carried the partial bytes forward. Decoding the two halves of '}<code>{'data: 你好'}</code>{' separately shows what happens without '}<code>{'stream: true'}</code>{'. The last run aborts after three events with an '}<code>{'AbortController'}</code>{', and the server notices the closed connection before writing token 4.'}</Prose>

    <H2>{'4. How LLM APIs frame a stream'}</H2>

    <Prose>{'SSE says how to cut bytes into events; it says nothing about what an event means. Each API puts its own JSON in the data field. How different are they? The drawing shows the same two-token answer, "Hi" then "!", as OpenAI\'s Chat Completions API and Anthropic\'s Messages API send it, from their documentation (checked 9 December 2026). The two text pieces keep their colours in both.'}</Prose>

    <ProviderFrames />

    <Prose>{'Chat Completions sends only data lines. Each carries a chunk object of type '}<code>{'chat.completion.chunk'}</code>{' whose '}<code>{'choices[0].delta'}</code>{' holds the new piece: the first chunk carries the role with empty content, the next ones carry text, and the last has an empty delta and a '}<code>{'finish_reason'}</code>{'. Its documented values are '}<code>{'stop'}</code>{', '}<code>{'length'}</code>{', '}<code>{'tool_calls'}</code>{', '}<code>{'content_filter'}</code>{' and the older '}<code>{'function_call'}</code>{'. The stream ends with the literal line '}<code>{'data: [DONE]'}</code>{', which is not JSON, so a client must test for it before parsing. With '}<code>{'stream_options: {"include_usage": true}'}</code>{' one more chunk arrives before '}<code>{'[DONE]'}</code>{' with an empty '}<code>{'choices'}</code>{' array and the token counts; the documentation warns that it may never arrive if the stream is interrupted.'}</Prose>

    <Prose>{'The Messages API names every event with an '}<code>{'event:'}</code>{' line and repeats the name in the JSON '}<code>{'type'}</code>{'. A '}<code>{'message_start'}</code>{' carries the message with empty content. Each content block (the cyan bracket) opens with '}<code>{'content_block_start'}</code>{', grows through '}<code>{'content_block_delta'}</code>{' events and closes with '}<code>{'content_block_stop'}</code>{'; the '}<code>{'index'}</code>{' says which block a delta belongs to, because a message can hold several: text, tool calls and thinking. The delta types listed are '}<code>{'text_delta'}</code>{', '}<code>{'input_json_delta'}</code>{' for tool arguments (partial JSON strings, to be parsed only once the block stops), '}<code>{'thinking_delta'}</code>{' and '}<code>{'signature_delta'}</code>{'. Then '}<code>{'message_delta'}</code>{' carries the stop reason and cumulative usage, and '}<code>{'message_stop'}</code>{' ends the message. '}<code>{'ping'}</code>{' events may appear anywhere, an '}<code>{'error'}</code>{' event such as '}<code>{'overloaded_error'}</code>{' can arrive mid-stream, and the documentation says new event types may be added, so a client should ignore types it does not know rather than fail.'}</Prose>

    <Prose>{'Several practical rules follow from the comparison. Accumulate text per block index, not in one string, or a tool call\'s JSON lands in the middle of the prose. Read the end of a stream from the protocol ('}<code>{'[DONE]'}</code>{', '}<code>{'message_stop'}</code>{'), not from the connection closing, because a closed connection without that marker means the answer was cut. Treat an error event as the end of the answer. OpenAI\'s newer Responses API moves towards the second style, with typed events such as '}<code>{'response.created'}</code>{', '}<code>{'response.output_text.delta'}</code>{' and '}<code>{'response.completed'}</code>{'. Many self-hosted servers copy the Chat Completions format; vLLM\'s server, for example, offers '}<code>{'/v1/chat/completions'}</code>{' and '}<code>{'/v1/responses'}</code>{' among its OpenAI-compatible endpoints.'}</Prose>

    <H2>{'5. Serve a stream from sockets'}</H2>

    <Prose>{'Which parts of a streaming server are protocol, and which are decisions? '}<code>{'stream_server.py'}</code>{' answers with the standard library alone: it reads an HTTP request from a socket, writes the response headers itself and then writes events as they are produced. The "model" is a fixed answer of 16 tokens on a timer, 300 ms before the first token and 40 ms between the rest; everything around it is real HTTP over real sockets.'}</Prose>

    <Program file="stream_server.py" />

    <Prose>{'The central decision is the split between '}<code>{'Generation'}</code>{' and the connection. A generation runs once, as its own task, and appends each event to a log. A connection is only a reader of that log with a cursor: '}<code>{'send_events'}</code>{' waits on a condition until the log grows, writes what is new and moves the cursor. Because the engine side never writes to a socket, a slow or vanished reader cannot stall it, and a second connection can pick up at any cursor. That is the resumption of section 11 and the stalled reader of section 9.'}</Prose>

    <Prose>{'The headers say what kind of response this is: '}<code>{'Content-Type: text/event-stream'}</code>{' (the only type '}<code>{'EventSource'}</code>{' accepts), '}<code>{'Cache-Control: no-cache'}</code>{' so no cache stores a live stream, and '}<code>{'X-Accel-Buffering: no'}</code>{', which section 7 explains. The body starts with '}<code>{'retry: 1000'}</code>{' and gives every event an id of the form '}<code>{'generation:number'}</code>{', so a reconnecting client can say exactly where it stopped. When the generation has produced nothing for '}<code>{'keepalive'}</code>{' seconds, the server writes a comment. A second task reads the socket only to learn when the client closes it. This program closes the connection to mark the end of the body; section 12 shows the chunked framing an ordinary HTTP/1.1 server uses instead.'}</Prose>

    <H2>{'6. Measure TTFT and token gaps at the client'}</H2>

    <Prose>{'What does a reader actually experience from this server? Only the client\'s clock can say, because it includes everything between the engine and the screen. '}<code>{'stream_demo.py'}</code>{' starts the server, connects with a raw socket, parses with '}<code>{'sse_parser.py'}</code>{' and stamps every event as it is parsed. Its first run is the plain case; the other three appear in sections 9 to 11.'}</Prose>

    <Program file="stream_demo.py" />

    <Output file="stream_demo-output.txt" />

    <Prose>{'Look at run 1. Each line is one parsed event with the time since the server started. The client measures TTFT from just before it sent the request to the first event that carries a token: 315 ms, of which 300 ms is the deliberate wait. The 15 gaps between tokens have a median of 50.4 ms and a largest of 71.8 ms, although the server sleeps 40 ms between tokens: on this machine each sleep overshoots. That is the point of measuring at the client. A configured or server-side figure describes what the server meant to do; the client\'s figure describes what happened.'}</Prose>

    <Prose>{'Three habits keep client-side numbers honest. Use a monotonic clock ('}<code>{'time.perf_counter'}</code>{' in Python, '}<code>{'performance.now'}</code>{' in a browser), never wall-clock time, which can jump. Decide what "first token" means: the first byte of the response, the first event, or the first event with visible text are different moments, and an OpenAI-style stream\'s first chunk carries only the role. And know whether an event holds one token or several. When a server packs several tokens into one event they share one arrival time, so the gaps between arrivals are not the gaps between tokens. The time per output token over a whole answer is (time of last token − time of first token) / (N − 1); report the distribution of gaps separately, with its median and a high percentile, because people notice stalls, not averages.'}</Prose>

    <H2>{'7. What sits between the server and the reader'}</H2>

    <Prose>{'Run 1 had nothing between the server and the client. In a deployment the bytes cross several programs, and each was written for responses that finish quickly. Which of them can hold bytes back, and which can cut a quiet connection? The drawing lists a typical path, with a buffer glyph where a hop can hold bytes, a clock where it has a timeout, and the setting that controls it in amber.'}</Prose>

    <DeliveryPath />

    <Prose>{'Follow one event down the path. The engine emits a token and the app server writes an event when its handler yields one; frameworks write each yield to the socket, and that is the first place a mistake can batch tokens. A compression layer is the second: compressors gather input into blocks before emitting output, so they hold small events back unless told to flush. A reverse proxy is the third and most common. In nginx, '}<code>{'proxy_buffering'}</code>{' is on by default, with buffers of one memory page (4 or 8 KB depending on the platform), and with buffering on, nginx reads the upstream response into those buffers rather than passing each piece straight on. With it off, the documentation says the response is passed to the client synchronously, immediately as it is received. A route can switch buffering off for itself by sending the response header '}<code>{'X-Accel-Buffering: no'}</code>{'. Load balancers usually pass bytes on but close connections that stay idle. CDNs and edge proxies vary by product and plan, so the only reliable statement about one is a measurement through it.'}</Prose>

    <Prose>{'How much does a buffer change what the reader sees, and does sending fewer, larger events help? In the lab the engine produces 40 tokens, the first at 400 ms and then one every 30 ms. The server packs a chosen number of tokens into each event; each event is 150 bytes of field names, JSON keys and ids plus 5 bytes of text per token. A proxy holds what it receives until it holds a chosen number of bytes, then forwards everything it holds, and forwards the rest when the response ends. The upper line marks each event the server writes, the middle line each moment the proxy forwards, the lower line each arrival 40 ms later.'}</Prose>

    <FlushLab />

    <Prose>{'With one token per event and no proxy buffer, each token arrives 40 ms after it is written: first at 440 ms, then every 30 ms. Choose a 4 KB buffer. The 40 events total 6,200 bytes, so the proxy forwards nothing until the 27th event brings its holding past 4,096 bytes; the first token then arrives at 1,220 ms after waiting 780 ms in the proxy, 26 more arrive in the same burst, and the last 13 wait for the end of the response. With an 8 KB buffer the whole answer arrives as one burst at 1,610 ms: the reader sees a spinner and then everything at once, which is the classic symptom. Now raise the tokens per event with no buffer: the first token waits until its event is full, so packing hurts the first token by (N − 1) × 30 ms while saving writes. Packing also cannot rescue a buffering proxy; with 4 tokens per event the whole answer is only 1,700 bytes, so a 4 KB buffer holds all of it until the end.'}</Prose>

    <Prose>{'The model is simple on purpose. A real nginx also forwards when its other buffers fill and has more settings, and compression adds its own block sizes, but the effect the lab shows is the one to look for: arrivals grouped into bursts whose size is a buffer\'s worth of bytes. '}<code>{'proxy_demo.py'}</code>{' puts a small proxy that behaves this way between the section 5 server and a client, over real sockets.'}</Prose>

    <Program file="proxy_demo.py" />

    <Output file="proxy_demo-output.txt" />

    <Prose>{'Runs 1 to 3 send a 128-token answer. Directly, the first event arrives at 309 ms and the rest arrive one per read. Through a proxy that holds 4,096 bytes and ignores the header, nothing arrives until 3,861 ms, when 114 events arrive in one read, and the last 15 come at the end: a TTFT more than ten times worse with no change to the server. Honouring '}<code>{'X-Accel-Buffering: no'}</code>{' restores the direct behaviour, because the server sent that header. The header is useful because it travels with the route; a proxy configured to ignore it, as in run 2, needs the setting changed in its own configuration. For nginx that looks like this (not run here; nginx is not installed on the machine that produced these outputs):'}</Prose>

    <CodeBlock language="nginx" filename="nginx-stream.conf">{NGINX}</CodeBlock>

    <Prose>{'Compression deserves its own check because it is often added later by someone else. Starlette\'s '}<code>{'GZipMiddleware'}</code>{' in version 1.6.0 lists '}<code>{'text/event-stream'}</code>{' among the content types it never compresses; section 12 confirms that by running it. Other frameworks and proxies differ by product and version, so look for a '}<code>{'Content-Encoding'}</code>{' header on the streamed response: if it is present, something is compressing, and probably buffering, the stream.'}</Prose>

    <H2>{'8. Silence and idle timeouts'}</H2>

    <Prose>{'An answer is not always a steady trickle. A request can wait in a queue, a model can think before it writes, and an agent can stop for a tool call that takes a minute. Meanwhile every hop on the path has a timeout for connections that carry nothing. AWS Application Load Balancers close a connection after 60 s with no data sent or received by default (adjustable from 1 to 4,000 s), and nginx\'s '}<code>{'proxy_read_timeout'}</code>{' closes an upstream connection after 60 s by default without a read, measured between two successive reads rather than over the whole response. Does a long silence kill the stream, and how often must the server speak to keep it alive?'}</Prose>

    <Prose>{'In the lab an answer sends 10 tokens from 0.5 s, falls silent for a stretch you choose, then sends 20 more. The upper line marks every byte on the connection: rose ticks for tokens, amber diamonds for keep-alive comments. The lower line is the balancer\'s view, the seconds since the last byte, which resets at every byte; the connection closes when it reaches the dashed timeout. Ticks after a close are drawn grey: they were never delivered.'}</Prose>

    <IdleLab />

    <Prose>{'With a 90 s silence, no keep-alive and a 60 s timeout, the line climbs to the timeout and the balancer closes the connection at 60.95 s, 60 s after the 10th token: only 10 of 30 tokens arrive. Shorten the silence below 60 s and everything arrives. Or keep the silence and send a comment every 15 s: the longest stretch without a byte becomes 15 s and the connection survives however long the tool call takes. Try keep-alive every 45 s with a 30 s timeout: comments that come less often than the timeout do nothing. The rule is that the keep-alive interval must be shorter than the smallest idle timeout on the path, with margin, which is why the standard itself suggests a comment line "every 15 seconds or so" for proxies that drop quiet connections.'}</Prose>

    <Prose>{'Runs 4 and 5 of '}<code>{'proxy_demo.py'}</code>{' show the same thing with real sockets and the timescale shrunk. A 16-token answer goes silent for 2 s after token 4, and the proxy closes connections that are idle for 1 s. Without keep-alive the client gets 4 events and the proxy closes; with a comment every 0.4 s all 17 events (16 tokens and the done event) arrive, with 5 comments the parser silently dropped. Raising every timeout on the path is the other fix, but you rarely control all of them, and the client sees no error event when a balancer cuts the connection; it sees a stream that stops without its end marker.'}</Prose>

    <Prose>{'Two related limits are easy to confuse with idle timeouts. Some load balancers limit the whole response time rather than the idle time, and comments do not extend that; check which kind each hop has. And TCP keepalive probes are not SSE keep-alives: the operating system sends them only after a connection has carried nothing for a while, to test whether the peer is still reachable, and they are invisible to the HTTP hops that enforce idle timeouts. A server that keeps writing to a connection whose peer has vanished learns of it only when its unacknowledged data times out or a reset arrives, which can take minutes; section 10 detects closed connections more directly.'}</Prose>

    <H2>{'9. A reader that falls behind'}</H2>

    <Prose>{'The engine produces tokens at its own pace; each reader takes them at the pace of its network and its device. What happens to the bytes a reader has not taken yet? They wait in buffers: in the server\'s socket send buffer, in the operating system on both ends and in every buffering hop between. When those are full, the server\'s write can no longer complete, and the writer must wait. That waiting is '}<strong>{'back-pressure'}</strong>{': the slow end slows the writer. In '}<code>{'stream_server.py'}</code>{' the wait is '}<code>{'await writer.drain()'}</code>{', which returns only when the socket\'s unsent data falls below its limit.'}</Prose>

    <Prose>{'Back-pressure is safe here because of the section 5 split: only the connection\'s sender waits, and the generation keeps appending to its log. In a relay that writes to every client from the engine\'s loop, as in '}{lesson('inference-system-architecture-end-to-end', 'section 9 of Inference System Architecture', '9-streams-need-bounded-buffers')}{', one stalled client would stall every sequence in the batch, so that relay closes the stream when a per-client buffer fills. Run 4 of '}<code>{'stream_demo.py'}</code>{' shows a reader that stops reading for 3 s, like a frozen browser tab, while an 8,000-token answer streams with no delay between tokens.'}</Prose>

    <Prose>{'Read the end of the output. The sockets and asyncio\'s own write buffer took in 3,867 events, 146,080 bytes, before the server\'s write had to wait at all (asyncio keeps writing until its buffer passes the 4,096-byte limit set in the server; the operating system holds the rest); this is how much a pair of local sockets can absorb on this machine, and a real network path adds more buffers. Then '}<code>{'drain'}</code>{' waited past the 0.5 s send timeout and the server closed that connection at 1,425 ms. The client noticed only at 3,064 ms, when it read again and found the buffered bytes followed by the end of the stream. Because the generation and its log survived, the client reconnected with its last id and received the remaining 4,134 events. A send timeout catches a reader that has stopped; a reader that is merely slow keeps draining a little, so a server that must bound its memory also limits how far a connection may lag behind its log.'}</Prose>

    <H2>{'10. Cancel work nobody is reading'}</H2>

    <Prose>{'When a reader leaves for good, the generation should stop. How does a server learn that the reader left, and what should it do? The drawing traces run 3 of '}<code>{'stream_demo.py'}</code>{'.'}</Prose>

    <CancelSequence />

    <Prose>{'The client asked for the stream and received three events, then closed the connection. The server learned it from the socket: its watcher task, which only reads, saw end of file the moment the client\'s close arrived. Writing alone is a poor detector, because the first write after a close often succeeds into the operating system\'s buffer. The server then waits a grace period, here 0.5 s, in case the client reconnects; nobody did, so it cancelled the generation and the engine could free the request\'s KV-cache blocks and refill its batch slot.'}</Prose>

    <Prose>{'The output shows the price of that grace period: the client left after token 3, but the generation had produced 12 of its 16 tokens by the time it was cancelled at 960 ms (the exact count varies from run to run with timing). Every abandoned stream pays the grace period in tokens nobody reads, so it should be as short as resumption allows. Without any cancellation, an abandoned stream costs its whole remaining answer. Platforms differ here: AWS documents that Lambda response streams are not interrupted or stopped when the invoking client disconnects, and bills the full function duration, so code running there must stop itself.'}</Prose>

    <H2>{'11. Reconnect and resume'}</H2>

    <Prose>{'Connections also drop by accident: a phone changes networks, a balancer cuts an idle stream, a server restarts. Can the reader continue where it was instead of starting again? Run 2 of '}<code>{'stream_demo.py'}</code>{' drops after event 5 and reconnects 0.2 s later; the drawing shows its messages and the event log underneath.'}</Prose>

    <ResumeSequence />

    <Prose>{'The client received events 1 to 5, and its parser\'s last event ID was '}<code>{'g2:5'}</code>{'. While it was away, the generation kept appending to the log, reaching event 9. The reconnecting request carried '}<code>{'Last-Event-ID: g2:5'}</code>{'; the server set the connection\'s cursor after event 5 and sent events 6 to 9 at once (all at 700 ms in the output), then the rest live as they were produced. The client received 5 + 12 events with no gap and no repeat, and the server generated the answer once. An '}<code>{'EventSource'}</code>{' does the client side by itself, sending the header after waiting the retry delay; a '}<code>{'fetch'}</code>{' client must do it explicitly, as practice task 6 builds.'}</Prose>

    <Prose>{'Resumption needs three things a server must decide on. The ids must identify a position in one generation, which is why they include the generation\'s name. The log must outlive the connection, for as long as you promise resumption, and then be deleted. And the reconnect must reach a server that can read the log: either the balancer routes by generation id ('}{lesson('request-routing-load-balancing', 'Request Routing & Load Balancing')}{' covers keyed routing), or the log lives in a shared store any server can read. The alternative is to start a fresh request, which costs a whole new prefill and repeats or loses text.'}</Prose>

    <Prose>{'Hosted APIs make different choices. OpenAI\'s background mode for the Responses API stores the generation and lets a client resume a dropped stream with a GET to the response that passes the last event\'s '}<code>{'sequence_number'}</code>{' as '}<code>{'starting_after'}</code>{'. Anthropic\'s streaming documentation describes recovery as a new request: keep the text received so far and ask the model to continue from it, noting that tool-use and thinking blocks cannot be partially recovered. The first is resumption; the second is a continuation that costs another prefill of the prompt plus the partial answer.'}</Prose>

    <H2>{'12. The same stream with ordinary libraries'}</H2>

    <Prose>{'In practice the server is a web framework and the client an HTTP library. Do they behave like the scratch versions, and where do they differ? '}<code>{'starlette_stream.py'}</code>{' writes the same token stream as a Starlette '}<code>{'StreamingResponse'}</code>{', serves it with uvicorn on a local port and reads it with httpx.'}</Prose>

    <Program file="starlette_stream.py" />

    <LessonTable caption="The scratch server and its library counterparts" headers={['Scratch version', 'Library version', 'What the library adds or changes']} rows={[
      ['writer.write of an event string', 'yield of an event string from an async generator', 'Starlette sends each yield as one body message'],
      ['headers written by hand, body ended by closing', <code>{'StreamingResponse('}<wbr />{'media_type="text/event-stream")'}</code>, 'uvicorn uses chunked transfer encoding and keeps the connection reusable'],
      ['a watcher task that reads end of file', 'Starlette listens for the ASGI disconnect message', 'the generator is cancelled; clean up in try/finally or except'],
      ['SSEParser fed from reader.read()', 'SSEParser fed from response.aiter_raw()', 'httpx handles HTTP framing and connection reuse'],
      ['no compression', 'GZipMiddleware', 'text/event-stream is excluded in Starlette 1.6.0'],
    ]} />

    <Output file="starlette_stream-output.txt" />

    <Prose>{'Part 1 shows the bytes before any library interprets them. Under the headers, uvicorn frames the body with '}<strong>{'chunked transfer encoding'}</strong>{' (RFC 9112): each chunk is its length in hexadecimal on its own line, then that many bytes. '}<code>{'21'}</code>{' is 33, the length of the first event, and '}<code>{'1e'}</code>{' is 30. So there are three layers of boundaries in one response: HTTP chunks, SSE events and UTF-8 characters, and none has to line up with the reads a client gets. Here each chunk happens to hold one event because each yield held one; an HTTP library removes the chunk framing before your parser sees the bytes, which is why the parser still has to handle events and characters split across reads.'}</Prose>

    <Prose>{'Part 2 measures the same answer at the client: TTFT 321 ms and a median gap of 50.1 ms, like the scratch server. Part 3 leaves after three events. uvicorn here reports ASGI spec version 2.3, so Starlette runs a task that listens for the disconnect message beside the generator and cancels the generator when it arrives: the generator saw '}<code>{'CancelledError'}</code>{' 1 ms after the client left. For a spec version of 2.4 or later Starlette instead relies on a failed send, which notices only at the next write. Either way, put the cancellation of the engine request in the generator\'s cleanup. Part 4 confirms the compression exclusion: the JSON report was gzip-encoded, the event stream was not.'}</Prose>

    <Prose>{'Provider SDKs sit one level higher. They parse the events, assemble the deltas and expose iterators of text or typed events, which is the right default in an application. The value of the parsing above is knowing what the SDK does for you, reading a stream that has no SDK, and diagnosing one that stops in the wrong place.'}</Prose>

    <H2>{'13. SSE, WebSockets and HTTP/2'}</H2>

    <Prose>{'SSE is not the only way to push tokens. When is something else the better choice? The drawing compares the connection each option sets up.'}</Prose>

    <Transports />

    <Prose>{'SSE is one HTTP request and one long response: the server talks, the client listens, and anything the client wants to say later is a separate request. A WebSocket starts as an HTTP request with an '}<code>{'Upgrade: websocket'}</code>{' header; after the server answers '}<code>{'101 Switching Protocols'}</code>{', the connection stops being HTTP and carries frames in both directions until either side closes it. Every hop must support that upgrade, and a WebSocket has no built-in event ids or reconnection; an application designs its own. With HTTP/2, many request and response pairs share one connection as numbered streams whose frames interleave, so an SSE response over HTTP/2 is just one of many streams on the connection.'}</Prose>

    <Prose>{'Why does that matter for streaming? A browser limits how many HTTP/1.1 connections it opens to one host. RFC 9112 sets no number, although earlier HTTP versions did; MDN documents six per browser and domain, shared across tabs, and notes that Chrome and Firefox will not raise it for EventSource.'}</Prose>

    <ConnectionSlots />

    <Prose>{'Six long-lived streams to one host use up every HTTP/1.1 connection, and a seventh request waits, even an unrelated page load. Over HTTP/2 one connection carries many streams; RFC 9113 starts with no limit on concurrent streams and recommends that servers allow at least 100. The fix for "too many streams" is therefore HTTP/2 end to end, not a switch from '}<code>{'EventSource'}</code>{' to '}<code>{'fetch'}</code>{': a '}<code>{'fetch'}</code>{' stream over HTTP/1.1 holds a connection just the same. RFC 9113 also says plainly that HTTP/2 does not address TCP head-of-line blocking: one lost packet delays every stream on the connection until it is retransmitted.'}</Prose>

    <LessonTable caption="Choosing a transport for model output" headers={['Option', 'Choose it when', 'Watch out for']} rows={[
      ['SSE over fetch or EventSource', 'one request produces one stream of output; the client is a browser or any HTTP client', 'buffering hops, idle timeouts, six connections per host on HTTP/1.1'],
      ['WebSocket', 'the client must send while the model is still writing, such as interruptions or audio in both directions', 'upgrade support on every hop; you design ids, reconnection and resumption yourself'],
      ['HTTP/2 or HTTP/3 below SSE', 'a client holds several streams to one host', 'the same buffering and timeouts; check every hop supports it'],
      ['gRPC streaming', 'service-to-service calls inside your own network, with typed messages', 'browsers need a translating proxy such as gRPC-Web'],
      ['Long polling', 'events are rare and nothing else gets through', 'a new request per batch of events; poor for 30 tokens per second'],
    ]} />

    <Prose>{'For the common case, a request in and a stream of tokens out, SSE is the simplest choice that works: it is plain HTTP, its failure modes are buffering and timeouts that can be diagnosed, and it carries ids and reconnection in the format. Interruption alone does not require a WebSocket either, since a client can cancel by closing the stream or by sending a separate request.'}</Prose>

    <H2>{'14. Diagnose a stream that misbehaves'}</H2>

    <Prose>{'Streams fail in ways that look alike from the screen: text arrives late, arrives in lumps, stops halfway or comes out garbled. How do you find the layer at fault? Record two timelines and compare them. The server stamps each event when it writes it (a sequence number and a monotonic time in a log line, or in the event itself); the client stamps each event when its parser emits it. Then repeat the comparison while removing layers: server alone, server plus proxy, plus balancer, the full production path. The first layer whose addition changes the client timeline is the culprit. This works even when nobody knows the full configuration of every hop.'}</Prose>

    <LessonTable caption="Symptoms and their usual causes" headers={['What the client timeline shows', 'Likely cause', 'Confirm and fix']} rows={[
      ['nothing, then everything at once at the end', 'a buffering proxy, CDN or compression layer', 'remove layers until arrivals are spread; turn off buffering for the route, exclude text/event-stream from compression'],
      ['bursts of many events at regular byte counts', 'a proxy forwarding when its buffer fills', 'burst size near 4 or 8 KB points at proxy buffers'],
      ['first token much later than the server says', 'buffering, a slow preflight, or a long queue', 'compare server write times with client arrivals; a cross-origin POST with JSON adds a CORS preflight, cached for Access-Control-Max-Age seconds (5 s if absent; Chromium caps it at 7,200 s, Firefox at 86,400 s)'],
      ['stops at a long pause, no end marker', 'an idle timeout on the path', 'match the pause length to each hop\'s timeout; add keep-alive comments'],
      ['� in otherwise fine text', 'decoding each chunk or each token on its own', 'one incremental decoder for the stream'],
      ['client crashes on an "empty" event', 'a parser that dispatches comments or treats [DONE] as JSON', 'follow the dispatch rules; test for [DONE] before parsing'],
      ['GPU busy after users close tabs', 'disconnects not propagated to the engine', 'watch for end of file; cancel after a short grace period'],
    ]} />

    <H2>{'15. Summary'}</H2>

    <Prose>{'Streaming sends each token as it is generated, so the reader waits for the time to first token instead of the whole answer, and can stop an answer early, which a server should turn into freed GPU capacity. Server-Sent Events carry the tokens as UTF-8 lines in one long HTTP response: fields named data, event, id and retry, comments starting with a colon, and a blank line that dispatches an event only if it has data. A correct client decodes the stream once, incrementally, keeps unfinished lines and characters between reads, and handles every line ending. APIs put their own JSON in the data field: OpenAI\'s chunks end with [DONE], Anthropic\'s named events wrap content blocks.'}</Prose>

    <Prose>{'Between server and reader, buffers turn a smooth stream into bursts and idle timeouts cut silent ones. Turn buffering off per route, keep compression away from the stream, and send comments more often than the shortest idle timeout. Decouple generation from connections with a log, so a slow reader waits alone, a vanished one triggers cancellation, and a returning one resumes from its Last-Event-ID. Measure TTFT and the gaps between tokens at the client with a monotonic clock. The assistant from the opening came out in lumps behind the company network because a hop buffered it, and stopped during tool calls because a hop timed out a silent connection: both visible by comparing server and client timelines.'}</Prose>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
    <H2>{'16. Independent practice'}</H2>

    <Prose>{'Each task uses its own numbers and setting. Open a hint only after trying; the worked solutions explain the reasoning as well as the result.'}</Prose>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'1. Parse a tool-call stream by hand'}</H3>
      <Prose>{'A stream arrives as these lines, where ⏎ marks CR LF and ↵ marks a lone LF. List every event that is dispatched with its type, data and last event ID, and the last event ID a reconnect would send at the end.'}</Prose>
      <CodeBlock language="text" filename="practice-1-stream.txt">{':ok⏎\nevent: tool⏎\ndata:{"a":⏎\ndata:  1}⏎\nid: 12⏎\n⏎\ndata: x↵\nid↵\n↵'}</CodeBlock>
      <details><summary>Hint</summary><Prose>{'A line with no colon is a field name with an empty value. Only one leading space is removed from a value.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'The comment ":ok" is ignored. The first blank line dispatches one event: type "tool", data "{"a":" and " 1}" joined by a line feed (the second data line had two spaces and keeps one), last event ID "12". The second block sets data to "x", then the line "id" with no colon sets the last event ID to the empty string, so the second event has type "message", data "x" and last event ID "" (empty). A reconnect would send no Last-Event-ID header at all, because the browser sends it only when the last event ID is not empty. The lone LF endings parse exactly like CR LF.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'2. Split an emoji'}</H3>
      <Prose>{'The event '}<code>{'data: 🙂 ok'}</code>{' followed by a blank line is 15 bytes: 64 61 74 61 3a 20 f0 9f 99 82 20 6f 6b 0a 0a. The network delivers it in two reads, cut between 9f and 99. What does decoding each read on its own give, and what does one incremental decoder give for each read?'}</Prose>
      <details><summary>Hint</summary><Prose>{'🙂 is one four-byte character, f0 9f 99 82. A decoder told a read is complete must decide what to do with a sequence that is cut short.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'Decoded alone, read 1 gives "data: " and one replacement character for the truncated f0 9f; read 2 begins with 99 82, two continuation bytes with no lead byte, which give two more replacement characters, then " ok" and two line feeds. The emoji is lost and three � take its place. An incremental decoder returns "data: " for read 1 and keeps f0 9f; for read 2 it completes 🙂 and returns "🙂 ok" with the line feeds. Python\'s codecs.getincrementaldecoder("utf-8") and a TextDecoder with stream: true both behave this way.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'3. Predict the bursts from a buffering proxy'}</H3>
      <Prose>{'An engine produces 60 tokens, the first at 250 ms and then one every 25 ms. Each event costs 120 bytes plus 4 bytes per token, and the proxy-to-reader trip takes 30 ms. A proxy forwards everything it holds once it holds at least 2,048 bytes, and the rest at the end. With one token per event, when does the reader see the first token, how many bursts arrive, and what is the longest wait between bursts? Then answer again with three tokens per event.'}</Prose>
      <details><summary>Hint</summary><Prose>{'Find how many events it takes to reach 2,048 bytes, and when the last of them is written.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'One token per event: each event is 124 bytes; 16 events are 1,984 bytes, 17 are 2,108, so the proxy forwards at the 17th event, written at 250 + 16 × 25 = 650 ms. The first token arrives at 680 ms instead of 280 ms. Releases follow at events 17, 34 and 51, and the last 9 events go out at the end (token 60 at 1,725 ms, arriving 1,755 ms): 4 bursts. The longest wait between bursts is 17 × 25 = 425 ms. Three tokens per event: 20 events of 132 bytes; 16 events (2,112 bytes) trigger the first release when token 48 is written at 250 + 47 × 25 = 1,425 ms, arriving at 1,455 ms, and the last 4 events arrive at 1,755 ms: 2 bursts, 300 ms apart. Packing tokens made the first token later, not earlier.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'4. Keep an agent\'s stream alive'}</H3>
      <Prose>{'An agent streams some text, then calls a search tool that takes 75 s, then streams the rest. The path\'s shortest idle timeout is 50 s. Does the stream survive with keep-alive comments every 20 s? Every 60 s? With none? If it is cut, when, measured from the start of the silence? Name a second fix that does not involve keep-alives, and why it is weaker.'}</Prose>
      <details><summary>Hint</summary><Prose>{'Find the longest stretch without a byte in each case and compare it with 50 s.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'Every 20 s: the longest stretch without a byte is 20 s, so the stream survives. Every 60 s: the first comment would come 60 s into the silence, but the connection was closed at 50 s, so it is cut exactly as with no keep-alive: 50 s into the silence, before the rest of the answer. The second fix is raising every idle timeout above the longest tool call; it is weaker because you may not control every hop, tool calls have no fixed upper bound, and a raised timeout also keeps dead connections open longer. Sending a short status event during the tool call (for example "searching") is an alternative keep-alive that the user can see.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'5. Find the layer from two logs'}</H3>
      <Prose>{'A team\'s server log shows events written every 30 ms from 0.21 s to 3.6 s. Through the production path, the browser log shows nothing until 2.94 s, then 92 events within 4 ms, then nothing until 3.62 s, when the remaining events arrive together. Requests sent from inside the cluster straight to the app server show events every 30 ms. Each event is about 44 bytes. Which layer do you suspect, what number supports it, and what two checks confirm it?'}</Prose>
      <details><summary>Hint</summary><Prose>{'Multiply the burst size by the event size.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'92 × 44 ≈ 4,048 bytes, almost exactly one 4 KB buffer, released when full; the remainder is released when the response ends. That points at a buffering hop between the app server and the browser, most likely a reverse proxy with response buffering on (or compression, which buffers too). Confirm by checking the streamed response for a Content-Encoding header, and by sending the same request through each layer in turn (app server, then proxy, then balancer) until the bursts appear. Fix with proxy_buffering off for the route or an X-Accel-Buffering: no response header if the proxy honours it, and exclude text/event-stream from compression.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'6. Write a client that resumes by itself'}</H3>
      <Prose>{'Using '}<code>{'stream_server.py'}</code>{', '}<code>{'proxy_demo.py'}</code>{' and '}<code>{'sse_parser.py'}</code>{', put the server behind run 4\'s proxy (1 s idle timeout, a 2 s silence after token 4) and give the server a 5 s grace period. Without adding keep-alives, write a client that receives the whole answer: when a connection ends without the done event, it waits the server\'s retry delay and reconnects with its last event ID. Print one line per dropped connection, then how many token events arrived over how many connections. Success: every token exactly once, ending with the done event.'}</Prose>
      <details><summary>Hint</summary><Prose>{'Keep one parser across connections, so its last event ID and retry delay carry over. Stop only on the done event, not on the end of a connection.'}</Prose></details>
      <details><summary>Worked solution</summary>
        <Prose>{'The parser outlives each connection, so '}<code>{'last_event_id'}</code>{' and '}<code>{'retry_ms'}</code>{' carry over; the loop ends only at the done event.'}</Prose>
        <CodeBlock language="python" filename="reconnect_solution.py">{RECONNECT_SOLUTION}</CodeBlock>
        <Prose>{'Run beside the lesson\'s programs, it prints:'}</Prose>
        <CodeBlock language="text" filename="reconnect_solution-output.txt">{RECONNECT_TRACE}</CodeBlock>
        <Prose>{'The proxy cut the first connection 1 s into the silence. The client waited the 1,000 ms retry delay from the stream, reconnected with '}<code>{'Last-Event-ID: c1:4'}</code>{', and the server continued from event 5 because the generation had survived its grace period. If the silence had outlasted the next idle period too, the loop would simply have reconnected again. Resumption hides idle timeouts from the reader, at the cost of a reconnect, but keep-alives avoid the cut entirely.'}</Prose>
      </details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'7. Compute TTFT and token gaps from an arrival log'}</H3>
      <Prose>{'A client sent a request at 0 ms and logged these events (time, tokens of text in the event): 410 ms role only, no text; 455 ms, 1; 497 ms, 1; 590 ms, 3; 622 ms, 1; 661 ms, 2; 700 ms, 1. Compute TTFT, the median gap between events that carry text, and the time per output token over the answer. Why do the last two differ?'}</Prose>
      <details><summary>Hint</summary><Prose>{'Count tokens, not events, for the time per output token: (last − first) / (N − 1).'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'TTFT is 455 ms, the first event with text; 410 ms is the first event, which a careless harness would report. The gaps between text events are 42, 93, 32, 39 and 39 ms, median 39 ms. There are 9 tokens, the first at 455 ms and the last at 700 ms, so the time per output token is 245 / 8 ≈ 30.6 ms. They differ because three events carried several tokens: the tokens inside one event share an arrival time, and the 93 ms gap was followed by three tokens at once. Report both, and the largest gap, which is what a reader notices.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'8. Price a grace period'}</H3>
      <Prose>{'A service starts 2,000 streams per minute; 8% are abandoned while still generating, and each stream generates 40 tokens per second. Estimate the tokens generated per minute for nobody with a grace period of 5 s, and of 1 s, assuming the abandoned generations would otherwise keep running past the grace period. What does a shorter grace period cost?'}</Prose>
      <details><summary>Hint</summary><Prose>{'Each abandoned stream wastes at most grace × rate tokens.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'160 streams per minute are abandoned. With 5 s each wastes up to 200 tokens: 32,000 tokens per minute. With 1 s, up to 40 each: 6,400 per minute. Without cancellation each would waste its whole remaining answer, usually far more. The cost of a short grace period is resumption: a client whose network drops for longer than the grace period cannot resume and must start a fresh request, paying a new prefill. Choose it from the distribution of real reconnect delays, for example long enough for the reconnects you see in 95% of drops.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'9. Choose a transport'}</H3>
      <Prose>{'A pair-programming assistant runs in the browser. Its answers stream into the editor; the user can type corrections that the model should take into account while it is still writing, and the editor sends file changes as they happen. Some users sit behind a corporate proxy. Choose a transport, say what you would test on the proxy path, and explain what you would do for users whose path fails.'}</Prose>
      <details><summary>Hint</summary><Prose>{'Ask whether the client really must send while the stream is open, and what each choice needs from every hop.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'The client sends continuously while the model writes, so a WebSocket fits: one connection with frames in both directions. Test that the corporate path passes the Upgrade handshake and keeps idle connections open (send application-level pings more often than the shortest idle timeout), and design message ids so a reconnect can resume. For users whose path does not pass WebSockets, fall back to SSE for the model\'s output plus ordinary POST requests for corrections and file changes, which works anywhere HTTP works; check that path for buffering. An answer that chooses SSE plus POSTs from the start is also reasonable if corrections are infrequent; the criteria are how often the client sends and what each hop supports.'}</Prose></details>
    </div>
    </section>

    <H2>{'17. Further learning, references and readiness'}</H2>

    <section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning" data-lesson-resource-list=""><H3>{'Further learning'}</H3>
      <ul>
        <li><a href="https://html.spec.whatwg.org/multipage/server-sent-events.html">{'WHATWG, HTML Living Standard, section 9.2 “Server-sent events”'}</a>{': the format and the parsing and reconnection algorithms, short enough to read in one sitting. Read it after section 3 and compare each step with '}<code>{'sse_parser.py'}</code>{'.'}</li>
        <li><a href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events">{'MDN, “Using server-sent events”'}</a>{': a practical browser-side guide to EventSource with examples; useful before writing a browser client.'}</li>
        <li><a href="https://platform.claude.com/docs/en/build-with-claude/streaming">{'Anthropic, “Streaming messages”'}</a>{' and '}<a href="https://developers.openai.com/api/docs/guides/streaming-responses">{'OpenAI, “Streaming API responses”'}</a>{': each provider\'s own event list with full raw examples. Open DevTools on a streaming chat page, or use '}<code>{'curl -N'}</code>{' against an API you have a key for, and match the raw bytes to section 4.'}</li>
        <li><a href="https://www.nngroup.com/articles/response-times-3-important-limits/">{'Jakob Nielsen, “Response Times: The 3 Important Limits” (1993)'}</a>{': the 0.1 s, 1 s and 10 s limits behind section 1, with the older studies they come from.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--references" data-lesson-ending="references" data-lesson-resource-list=""><H3>{'Technical references'}</H3>
      <ul>
        <li><a href="https://html.spec.whatwg.org/multipage/server-sent-events.html">{'WHATWG HTML Living Standard, Server-sent events'}</a>{' (checked 9 December 2026): fields, line endings, dispatch, Last-Event-ID, retry, status 204, the 15-second comment suggestion.'}</li>
        <li><a href="https://www.rfc-editor.org/rfc/rfc9112.html">{'RFC 9112, HTTP/1.1'}</a>{': chunked transfer coding (section 7.1) and connection concurrency with no fixed limit (section 9.4).'}</li>
        <li><a href="https://www.rfc-editor.org/rfc/rfc9113.html">{'RFC 9113, HTTP/2'}</a>{': SETTINGS_MAX_CONCURRENT_STREAMS (initially unlimited, at least 100 recommended) and TCP head-of-line blocking.'}</li>
        <li><a href="https://developer.mozilla.org/en-US/docs/Web/API/EventSource">{'MDN, EventSource'}</a>{': the limit of six connections per browser and domain without HTTP/2. '}<a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Max-Age">{'MDN, Access-Control-Max-Age'}</a>{': default 5 s; Chromium caps at 7,200 s, Firefox at 86,400 s.'}</li>
        <li><a href="https://developers.openai.com/api/reference/resources/chat">{'OpenAI API reference, Chat'}</a>{' (checked 9 December 2026): chunk objects, finish_reason values, include_usage and data: [DONE]. '}<a href="https://developers.openai.com/api/docs/guides/background">{'OpenAI, Background mode'}</a>{': resuming a stream with starting_after.'}</li>
        <li><a href="https://platform.claude.com/docs/en/build-with-claude/streaming">{'Anthropic, Streaming messages'}</a>{' (checked 9 December 2026): event flow, delta types, ping and error events, unknown event types, error recovery.'}</li>
        <li><a href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html">{'nginx, ngx_http_proxy_module'}</a>{': proxy_buffering, proxy_buffer_size, X-Accel-Buffering, proxy_read_timeout.'}</li>
        <li><a href="https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-load-balancer-attributes.html">{'AWS, Application Load Balancer attributes'}</a>{': idle timeout default 60 s, range 1–4,000 s. '}<a href="https://docs.aws.amazon.com/lambda/latest/dg/configuration-response-streaming.html">{'AWS, Lambda response streaming'}</a>{': streams continue after the client disconnects.'}</li>
        <li><a href="https://docs.vllm.ai/en/latest/serving/online_serving/">{'vLLM documentation, online serving'}</a>{': its OpenAI-compatible endpoints. '}<a href="https://huggingface.co/docs/text-generation-inference/index">{'Text Generation Inference documentation'}</a>{': the project states it is now in maintenance mode.'}</li>
        <li><a href="https://www.starlette.dev/responses/">{'Starlette documentation, Responses'}</a>{' and '}<a href="https://www.python-httpx.org/quickstart/#streaming-responses">{'HTTPX, streaming responses'}</a>{': StreamingResponse and client.stream as used in section 12.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H3>{'Readiness'}</H3>
      <Prose>{'You are ready to move on when you can write out an event stream byte by byte and say what a parser dispatches; explain why a stream must be decoded once and incrementally; read an OpenAI or Anthropic stream and say where the text, the tool arguments and the end are; measure TTFT and token gaps at a client and say which moment you called the first token; find a buffering or timing-out hop from two timelines; and design a server that cancels abandoned generations and resumes dropped ones.'}</Prose>
      <Prose>{'Take a streaming endpoint you can reach and record a client-side timeline of it, directly and through whatever proxy sits in front of it. The next lesson, '}{lesson('cost-optimization-tco-analysis', 'Cost Optimization & TCO Analysis')}{', turns to what the whole serving system costs, including the GPU time that cancelled and abandoned streams waste.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Streaming & Server-Sent Events (SSE)',
  readTime: '75 min',
  content: () => <StreamingLesson />,
};
