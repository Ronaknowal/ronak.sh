# Autoscaling & GPU Resource Management: research record and claim ledger

Revision 1 of the rewritten lesson, full mode, 8 December 2026. Author record; not an independent review.

## Scope, outcomes, title

Title kept: the lesson still covers autoscaling LLM replicas and the GPU resources (nodes, spot capacity, start-up) behind them. Outcomes: turn token demand into a replica count with headroom; explain why GPU utilisation is a poor signal and name better ones; trace a scale-up through the Kubernetes control loop; step the HPA rule (tolerance, stabilization, rate limits); compute when a reactive fleet falls behind a ramp and implement a forecast-led policy (scratch Holt–Winters + statsmodels bridge); diagnose flapping; drain a spot replica; map the rules onto HPA/KEDA/Knative/Ray Serve.

Ownership: queueing behaviour near ρ = 1 belongs to Queueing Theory for LLM Serving (linked, recalled in one paragraph); KV pool mechanics to KV-Cache and Continuous Batching (linked); request spreading to Request Routing & Load Balancing; replica placement in the system to Inference System Architecture; workload-dependent service rates to Inference Cost Economics §7; per-token latency levers to Speculative Decoding. Disaggregated prefill/decode (next lesson) gets the per-pool autoscaling bridge in the readiness note. No topic notes existed for this id.

Running example: one service at μ = 1.5 k tok/s per replica, ρ = 0.75 (assumptions), a constructed three-day demand (09:00 surge repeated daily, a day-3 burst) and one real hour (Azure conversation trace).

## Canonical treatments read

- Kubernetes HPA concept page (last modified 3 Dec 2026): algorithm, tolerance, stabilization windows, default behavior, not-ready pods, scale to zero. Canonical tool reference; its algorithm is reproduced in `hpa_rule.py`.
- Hyndman & Athanasopoulos, FPP3 §8.3 (Holt–Winters): additive component equations used verbatim in notation (seasonal update uses ℓ_{t−1}+b_{t−1}).
- Google SRE book, "Handling Overload": capacity in resources, client-side throttling, retry budgets (used for the retry sentence in section 8).
- ServerlessLLM (OSDI 2024) abstract page: start-up as a checkpoint-loading problem; local multi-tier storage.
Coverage decisions from these: queue-based / panic-mode windows (Knative) included as a short paragraph; HPA not-ready pod handling noted only in the programme comment (deeper detail than the lesson needs); model-based forecasting beyond Holt–Winters (Prophet, learned predictors) left out with no owner proposed; multi-region and quota placed in the deeper branch (section 11).

## Claim ledger (read 8 December 2026)

| Claim in lesson | Source and locator | Checked |
| --- | --- | --- |
| desired = ceil(current × metric/target); tolerance 0.1; sync period 15 s; scale-down window 300 s; default scaleUp policies 100% or 4 pods per 15 s (Max); highest recommendation in window; scale to zero beta and on by default since 1.37 for object/external metrics | https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/ (Algorithm details, Tolerance, Stabilization window, Default behavior, Scaling to and from zero) | quoted text |
| KEDA pollingInterval 30 s, cooldownPeriod 300 s only for scaling to 0, minReplicaCount 0, maxReplicaCount 100, metricType default AverageValue, advanced.horizontalPodAutoscalerConfig.behavior passed to the HPA; v2.21 | https://keda.sh/docs/latest/reference/scaledobject-spec/ | quoted |
| KEDA prometheus trigger fields serverAddress, query, threshold | https://keda.sh/docs/latest/scalers/prometheus/ (v2.21) | quoted |
| Knative KPA: stable window 60 s, panic window 10%, panic threshold 200%, no scale-down in panic | https://knative.dev/docs/serving/autoscaling/kpa-specific/ | quoted |
| Ray Serve defaults: target_ongoing_requests 2, upscale_delay_s 30, downscale_delay_s 600, metrics_interval_s 10, min_replicas 1 | https://docs.ray.io/en/latest/serve/advanced-guides/advanced-autoscaling.html | quoted |
| NVML GPU utilisation = percent of sample period with one or more kernels executing | https://docs.nvidia.com/deploy/nvml-api/api/structnvmlUtilization__t.html (updated 11 Nov 2026) | quoted |
| vLLM metric names vllm:num_requests_waiting, vllm:num_requests_running, vllm:kv_cache_usage_perc (1 = 100%), vllm:time_to_first_token_seconds | https://docs.vllm.ai/en/latest/usage/metrics.html and design/metrics | quoted |
| vLLM reserves a configured fraction of GPU memory at start (--gpu-memory-utilization) | https://docs.vllm.ai/en/latest/configuration/engine_args.html | quoted; the lesson avoids the version-dependent default |
| A100 80GB SXM 2,039 GB/s; H100 SXM 3.35 TB/s | https://www.nvidia.com/en-us/data-center/a100/ ; https://www.nvidia.com/en-us/data-center/h100/ | spec tables |
| AWS spot notice two minutes | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-instance-termination-notices.html | quoted |
| Azure spot eviction 30 seconds' notice (Scheduled Events) | https://learn.microsoft.com/en-us/azure/virtual-machines/spot-vms (updated 20 Nov 2026) | quoted |
| Google Cloud spot: notice 0 s (default) or 120 s; shutdown best effort up to 30 s | https://docs.cloud.google.com/compute/docs/instances/spot | quoted |
| Pending (unschedulable) pods trigger node provisioning; Cluster Autoscaler and Karpenter | https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/ | quoted |
| Prometheus default scrape_interval 1 m | https://prometheus.io/docs/prometheus/latest/configuration/configuration/ | quoted |
| statsmodels ExponentialSmoothing known initialisation; same updates as ours | statsmodels page + local run (0.14.6): max gap 3.6e-15 | executed |
| Azure LLM trace: CC BY 4.0, fields, Splitwise citation; README date 11 Nov vs timestamps 16 Nov | Azure Public Dataset commit 215becda…, local pinned copy SHA 2f1e5b66… (from the queueing lesson's acquisition) | file hash and rows checked |
| ServerlessLLM: loading-optimised checkpoints, multi-tier loading | https://www.usenix.org/conference/osdi24/presentation/fu | abstract |

Removed as unsourced or wrong: HPA ~100 replica limit; CloudTrail RequestLimitExceeded; Helm chart version; KEDA version "as of 2026"; PredictKube; SageMaker policy details; "HBM 80/120 GB/s"; "utilisation reads 45%".

## Constructed inputs (labelled in the lesson)

μ = 1.5 k tok/s, ρ = 0.75; demand shape, growth, noise (mulberry32, seed 7) and burst; start-up phase durations (15 s, 180 s, 60 s, 175 s = 140 GB / 0.8 GB/s, 20 s); signal-lab replica (pool of 200, 25 + 0.05·n ms steps, 1 ms gap); spot requests and 30 tok/s; prices $6.00/$2.50 and 0.05 interruptions/h; HPA readings.

## Further-learning resources reviewed

HPA concept page (read), FPP3 §8.3 (read), SRE Handling Overload (read), ServerlessLLM page (abstract read). No videos are recommended; none were watched.
