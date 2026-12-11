# Multi-Region & Global Inference Infrastructure: research record and claim ledger

Revision 1 of the rewritten lesson, full mode, 9 December 2026. Author record; not an independent review.

## Scope, outcomes, title

Title kept. Outcomes: compute the propagation floor and the network part of TTFT for fresh, edge-terminated and open connections; steer users with GeoDNS (latency, geolocation, weighted) or anycast and explain their failover behaviour (detection, DNS caching, fail-open rules); compute availability with N regions when failures are partly correlated; size utilisation for one or two regional losses (u ≤ (N−k)/N), including inside a residency boundary; route under per-tenant allowed jurisdictions with a controlled 503; say what state follows a request (history, KV, prefix caches, answer caches, counters, streams); stage weights and roll versions region by region with version pinning; price cross-region traffic.

Ownership (linked, not repeated): intra-region instance choice and cache-aware routing → Request Routing (§1, §6); capacity in tokens, start-up lag and headroom over a ramp → Autoscaling (§2, §5, §6); TTFT anatomy, queueing, retry budgets → Inference System Architecture (§2, §3, §7); KV size per token → KV-Cache; KV transfer within a data centre → Disaggregated Prefill & Decode (§5); prefix caches → Prefix Caching; answer caches and isolation → Caching Strategies; shared counters → Rate Limiting (§10); stream resume → Streaming SSE (§11); prompt logging → Observability (§7); challenger/canary judging → Multi-Model Serving (§7); cost models → Cost Optimization & TCO and Inference Cost Economics (§2). TCO and Edge lessons are being rewritten by other authors; only linked by id, not edited. No topic note existed for this id.

Running example: one chat service with regions Frankfurt, Amsterdam (both EU), Virginia, Tokyo; user sites near those plus Sydney; measured Azure round trips.

## Canonical treatments read

- Google SRE book ch. 19, Load Balancing at the Frontend: DNS steering, resolver location, TTL limits on change, VIPs. Used for sections 3–4 and further learning.
- AWS Fault Isolation Boundaries whitepaper (control planes and data planes; global services): static stability, global control planes in one region. Used for sections 1 and 5.
- RFC 4786 (anycast operation, BCP 126): definition, stability for long flows. Further learning.
Coverage decisions: active-active vs active-passive kept (section 11); RPO/RTO vocabulary left to the planned System Design lesson "Multi-Region Architecture, Data Residency & Disaster Recovery" (database replication is not an LLM-serving outcome here); BGP convergence details for anycast edge loss left out (the edge failure case is mentioned via fail-open/edge behaviour only); QUIC/0-RTT mentioned as a caveat, not modelled.

## Claim ledger (read 9 December 2026 unless noted)

| Claim in lesson | Source and locator | Checked |
| --- | --- | --- |
| Measured P50 RTTs: GWC↔WE 11/11; GWC→EUS 94, EUS→GWC 94; WE→EUS 85, EUS→WE 83; GWC→JE 235, JE→GWC 236; WE→JE 233, JE→WE 234; EUS↔JE 162; AE→GWC 267, AE→WE 264, AE→EUS 202, AE→JE 104; Brazil South→EUS 118, →GWC 198 (practice 1) | https://learn.microsoft.com/en-us/azure/networking/azure-network-latency (updated 2026-08-20; dataset 30 days ending 2026-07-30; P50 of 1-minute probes; directional) | table cells read |
| Fibre ≈ 200,000 km/s | https://en.wikipedia.org/wiki/Optical_fiber (Principle of operation) | quoted. Corning datasheets (group index 1.468) returned 403 and were not used |
| TLS 1.3 full handshake 1-RTT; 0-RTT early data | RFC 8446 §2.3 ("added to the 1-RTT handshake") | quoted |
| Route 53 latency records use AWS latency data over time; EDNS client subnet | Route 53 DG, routing-policy-latency | quoted |
| Health checks every 10 or 30 s; failure threshold default 3; >18% checkers healthy | Route 53 DG, dns-failover-determining-health-of-endpoints | quoted |
| ResourceRecordSet fields; TTL ≤ 60 s recommended with health checks; all-unhealthy group treated healthy; geolocation fallback | Route 53 API reference, API_ResourceRecordSet | quoted |
| Global Accelerator: anycast static IPs, two IPv4 / four for dual-stack; TCP terminated at edge; health checks; established connections kept until 340 s idle timeout; traffic dials/weights; no healthy endpoint → all endpoints | GA DG, introduction-how-it-works | quoted |
| Control/data plane definitions; static stability; Route 53 / IAM control planes in us-east-1 | AWS whitepaper pages control-planes-and-data-planes, global-services | quoted |
| GDPR Chapter V = Arts 44–50; Art 46(2)(b) BCRs, (c) SCCs | gdpr-info.eu chapter-5, art-46 (EUR-Lex fetch truncated before Chapter V) | headings read |
| DPF adequacy adopted 10 July (2023, decision 2023/1795); covers companies participating in the DPF | European Commission, EU-US data transfers page | quoted |
| OpenAI EU data residency 5 Feb 2025; per-project; in-region with zero data retention; existing projects cannot switch | openai.com/index/introducing-data-residency-in-europe (updates to 16 Jan 2026) | quoted |
| Foundry deployment types: Global any region; Data Zone EU/US/APAC; Standard/Regional Provisioned within geography; data at rest in geography | learn.microsoft.com … foundry-models/concepts/deployment-types (updated 2026-08-12) | quoted |
| Bedrock cross-region inference: geographic vs global profiles; no extra routing cost; AWS network; inferenceRegion in CloudTrail; global ~10% savings (not used) | docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html | quoted |
| Llama 3 70B: 80 layers, dim 8192, 64 heads, 8 KV heads → head dim 128 | arXiv 2407.21783 Table 3 | read |
| content_block_delta event bytes (131 bytes, 10 text) | platform.claude.com streaming docs, raw stream example | copied verbatim into egress.py and counted |
| AWS data transfer: internet out first 10 TB $0.09/GB (us-east-1); us-east-1 → other regions $0.02/GB; Tokyo→Virginia $0.09, Sydney→Virginia $0.098, Frankfurt→Virginia $0.02; inbound $0 | AWS price list API offer AWSDataTransfer, us-east-1 file, publicationDate 2026-11-19T10:58:41Z (parsed locally; the EC2 pricing page does not render the rates) | values extracted by script |

## Constructed inputs (labelled in the lesson and data-provenance.md)

Access RTT 20 ms and server time 250 ms (lab 1); practice 1 uses 25 ms and 300 ms. City coordinates (0.1°). Failover: 30 clients, Mulberry32 seed 11 (10,000 clients seed 12), threshold 3, TTL-ignoring hold 600 s. Correlated events 1 h. Capacity units and the 90% utilisation limit. Link speeds, prefill rates (5,000 and 20,000 tok/s), 4 bytes/token, 500 events per answer.

## Removed as unsourced or wrong

10–25k GPUs per region cap; "within 40 ms of every user"; four-nines claims for frontier labs; 30–60% prefill waste; 20–40% prefix-caching saving; 40–70% COGS; 3–8 minute scale-up lead; GA "100+ edge locations / 86 cities"; AFD "118 edge locations" and its "2026 unicast transition"; GCP "140+ edge locations"; "PTU has no cross-region routing" (wrong: Global/Data Zone Provisioned exist); 2 KB per token; single-region thresholds in the decision matrix; "20–40 minutes" replication; the 70% headroom rule (replaced by (N−k)/N).

## Further-learning resources reviewed

SRE ch. 19 (page read via fetch), AWS Fault Isolation Boundaries (two pages read), Azure latency page (read), RFC 4786 (title, definition and §4.1 read). No videos recommended; none watched.
