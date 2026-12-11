// Formulas of memory_budget.py and latency_budget.py (public/learn-code/edge-on-premise/), for the labs.
import { EDGE_DATA } from './edge-on-premise-data.js';

export const SPECS = EDGE_DATA.specs;
export const GB = 1e9;

export const MODEL_NAMES = {
  'llama-3.2-3b': 'Llama 3.2 3B',
  'llama-3.1-8b': 'Llama 3.1 8B',
  'qwen2.5-14b': 'Qwen2.5 14B',
  'llama-3.1-70b': 'Llama 3.1 70B',
};
export const DEVICE_NAMES = {
  'jetson-orin-nano-8gb': 'Jetson Orin Nano 8 GB',
  'macbook-air-m4-16gb': 'MacBook Air M4 16 GB',
  'jetson-agx-orin-64gb': 'Jetson AGX Orin 64 GB',
  'h100-sxm-80gb': 'H100 SXM 80 GB',
};
export const DEVICE_SHORT = {
  'jetson-orin-nano-8gb': 'Orin Nano',
  'macbook-air-m4-16gb': 'MacBook Air',
  'jetson-agx-orin-64gb': 'AGX Orin',
  'h100-sxm-80gb': 'H100',
};

export const weightBytes = (model, bits) => model.params * bits / 8;
export const kvBytesPerToken = (model, bytesPerValue = SPECS.kv_bytes_per_value) => 2 * model.layers * model.kv_heads * model.head_dim * bytesPerValue;
export const bytesReadPerToken = (model, bits, context, bytesPerValue = SPECS.kv_bytes_per_value) => {
  const skipped = model.tied_output ? 0 : model.embedding_params;
  return (model.params - skipped) * bits / 8 + context * kvBytesPerToken(model, bytesPerValue);
};
export const freeBytes = device => (device.memory_gb - device.reserved_gb) * GB;

export function budget(modelKey, format, kvTokens) {
  const model = SPECS.models[modelKey];
  const bits = SPECS.formats_bits_per_weight[format];
  const weights = weightBytes(model, bits);
  const kv = kvTokens * kvBytesPerToken(model);
  const runtime = SPECS.runtime_buffers_gb * GB;
  return { weights, kv, runtime, total: weights + kv + runtime };
}

export function decodeBound(modelKey, format, context, deviceKey) {
  const model = SPECS.models[modelKey];
  const bits = SPECS.formats_bits_per_weight[format];
  return SPECS.devices[deviceKey].bandwidth_gb_s * GB / bytesReadPerToken(model, bits, context);
}

/* llama.cpp's Apple Silicon runs: the bandwidth bound for each format at a 64-token context. */
export const APPLE = EDGE_DATA.apple;
export function appleBound(chip, format) {
  return chip.bandwidth_gb_s * GB / bytesReadPerToken(APPLE.model_shape, APPLE.bits_per_weight[format], 64);
}

/* Time to first token (latency_budget.py). */
export const LATENCY = {
  params: 6.74e9, peak: 989.5e12, utilisation: 0.5, edgeRate: 439.78, lanMs: 2, queueMs: 20,
};
export const cloudPrefillMs = tokens => 1000 * 2 * LATENCY.params * tokens / (LATENCY.peak * LATENCY.utilisation);
export const edgePrefillMs = tokens => 1000 * tokens / LATENCY.edgeRate;
export const cloudMs = (tokens, rtt) => rtt + LATENCY.queueMs + cloudPrefillMs(tokens);
export const edgeMs = tokens => LATENCY.lanMs + LATENCY.queueMs + edgePrefillMs(tokens);
export const crossoverRttMs = tokens => edgeMs(tokens) - cloudMs(tokens, 0);
