# Where the inputs come from

## Measured data

- **Round trips between regions** (`mr_common.py`): median (P50) round-trip times from Microsoft's page "Azure network round-trip latency statistics" (updated 20 August 2026), for the 30 days ending 30 July 2026. Microsoft measures them with probes between its regions every minute. The lesson's names stand for these Azure regions: Frankfurt = Germany West Central, Amsterdam = West Europe, Virginia = East US, Tokyo = Japan East, Sydney = Australia East. Each value is for the direction named (source first); the two directions can differ by a few milliseconds.
- **Prices** (`egress.py`): AWS list prices for data transfer from the public price list (offer AWSDataTransfer, region us-east-1, published 19 November 2026): $0.09 per GB to the internet for the first 10 TB a month, $0.02 per GB from US East (N. Virginia) to another region, $0 into a region.
- **One streamed event** (`egress.py`): the `content_block_delta` event shown in Anthropic's streaming documentation (read 9 December 2026), byte for byte.
- **Model shape** (`egress.py`): 80 layers and 8 key/value heads of 128 dimensions, the Llama 3 70B configuration in Table 3 of "The Llama 3 Herd of Models" (2024).

## Assumptions, chosen to make each mechanism visible

- **Places**: city coordinates rounded to 0.1 degree, used for the great-circle distance. Moving a point by 10 km changes the floor by 0.1 ms.
- **Speed in fibre**: 200,000 km/s.
- **Time to first token**: an access round trip of 20 ms between users and their nearest edge or region, and 250 ms of queueing and prefill. These are not measurements of any provider or model.
- **Failover**: 30 clients (10,000 for the convergence check) whose cache cycles are spread at random by Mulberry32 with seed 11 (seed 12 for 10,000); a failure threshold of 3 checks; resolvers that ignore the TTL keep answers for 600 s.
- **Availability**: correlated events last one hour each.
- **Capacity and routing**: region capacities, demand and utilisation are in made-up units (replica-loads, or concurrent requests); the 90% utilisation limit in `residency_router.py` is a policy choice.
- **State and weights**: link speeds of 1, 10 and 100 Gbit/s, prefill rates of 5,000 and 20,000 tokens per second, 4 bytes of text per token, 2 bytes per parameter for a 70-billion-parameter model, and 500 streamed events per answer.

None of the outputs is a prediction for a particular deployment; change the constants at the top of each programme to match your own.
