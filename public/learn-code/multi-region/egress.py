"""What crossing a region boundary costs, in bytes, seconds and dollars.

Prices are list prices from the AWS price list for data transfer (published
19 November 2026): out of US East (N. Virginia) to the internet, first 10 TB
a month, $0.09/GB; from US East to another region, $0.02/GB; into a region,
$0. Other clouds and negotiated rates differ, so treat these as one example.
"""
INTERNET_PER_GB = 0.09
INTER_REGION_PER_GB = 0.02
GB = 1e9
BYTES_PER_TOKEN = 4        # an assumption for English text; the exact figure depends on the tokenizer

# One streamed text event, byte for byte as the Anthropic streaming documentation
# shows it (a delta carrying the text "ello frien"), with the blank line that ends it.
EVENT = ('event: content_block_delta\n'
         'data: {"type": "content_block_delta","index": 0,"delta": {"type": "text_delta", '
         '"text": "ello frien"}}\n\n')
event_bytes = len(EVENT.encode("utf-8"))
print(f"one streamed event: {event_bytes} bytes, of which {len('ello frien')} are text")

responses = 1_000_000
events_per_response = 500                 # assume one event per output token
stream_gb = responses * events_per_response * event_bytes / GB
print(f"{responses:,} answers of {events_per_response} events: {stream_gb:,.1f} GB, "
      f"${stream_gb * INTERNET_PER_GB:,.2f} to send to users")
print(f"  the same bytes forwarded once more between regions: ${stream_gb * INTER_REGION_PER_GB:,.2f}")

print()
# KV cache of a Llama 3 70B-shaped model: 80 layers, 8 key/value heads of 128 dims,
# keys and values (2), 2 bytes per number (16-bit).
kv_per_token = 80 * 8 * 128 * 2 * 2
context = 8_000
kv_bytes = kv_per_token * context
print(f"KV cache: {kv_per_token:,} bytes per token; {context:,}-token conversation = {kv_bytes / GB:.2f} GB")
for gbit in (1, 10, 100):
    seconds = kv_bytes * 8 / (gbit * 1e9)
    print(f"  moved at {gbit:>3} Gbit/s: {seconds:6.2f} s, ${kv_bytes / GB * INTER_REGION_PER_GB:.4f} between regions")
for prefill_rate in (5_000, 20_000):
    print(f"  recomputed by prefill at {prefill_rate:,} tokens/s: {context / prefill_rate:.2f} s, "
          f"while the text itself is about {context * BYTES_PER_TOKEN / 1e3:.0f} KB")

print()
weights_gb = 70e9 * 2 / GB                # 70 billion parameters at 2 bytes each
for regions in (2, 4):
    copies = regions - 1
    print(f"one release of {weights_gb:.0f} GB of weights to {regions} regions: {copies} cross-region "
          f"cop{'y' if copies == 1 else 'ies'}, "
          f"${copies * weights_gb * INTER_REGION_PER_GB:.2f}")
for gbit in (1, 10):
    print(f"  one copy at {gbit} Gbit/s: {weights_gb * 8 / gbit / 60:.1f} minutes")
