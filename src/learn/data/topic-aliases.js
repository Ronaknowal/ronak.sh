// Topics that were merged into a shared lesson or given a narrower title.
// Old links and bookmarks open the lesson that now teaches the subject.
export const topicAliases = {
  // Merged: one lesson, shown in every module that needs it.
  "process-reward-models-prms-vs-outcome-reward-models-orms": "process-reward-models-prm-vs-outcome-reward-models-orm",
  "sim-to-real-transfer-domain-randomization-for-robotics": "sim-to-real-transfer-domain-randomization",
  "vision-language-action-models-rt-2-octo": "vision-language-action-models-robot-foundation-models",
  "video-generation-sora-runway-gen-3-kling-wan": "video-generation-architectures-training",
  "contamination-detection-evaluation-integrity": "benchmark-contamination-detection-methods",
  "llm-as-judge-arena-style-evaluation": "llm-as-judge-paradigm-core-methodology",
  "slam-simultaneous-localization-and-mapping": "graph-based-slam-data-association-loop-closure",
  // Renamed: the lesson took a title of its own.
  "reward-modeling-rlhf-for-llms": "learning-from-comparisons-reward-models-kl-control-over-optimization",
  // Narrowed: the shared core has its own lesson, so this one teaches only what is new.
  "neural-architecture-search-nas": "efficient-hardware-aware-neural-architecture-search",
  "darts-meta-learned-architectures": "meta-learned-architectures-adapting-architecture-search-across-tasks",
  "structured-output-json-mode-outlines-grammar-constraints": "tool-calls-json-mode-in-practice",
  "tokenizer-free-byte-level-models-megabyte-spacebyte": "hierarchical-byte-level-models-megabyte-spacebyte",
  "speculative-decoding-variants-medusa-eagle-self-speculative": "self-speculative-decoding-early-exit-layer-skipping-drafts",
  "agentic-rag-deep-research-multi-step-retrieval": "deep-research-agents-long-multi-step-retrieval",
  "text-to-image-generation-dall-e-stable-diffusion-flux-midjourney": "text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney",
  "self-supervised-visual-learning-mae-dino-simclr-clip": "self-supervised-vision-an-overview-mae-dino-simclr-clip",
  "3d-vision-nerf-3d-gaussian-splatting-depth-estimation": "3d-vision-nerf-3d-gaussian-splatting",
  "policy-gradients-baselines-generalized-advantage-estimation-gae": "baselines-advantage-estimation-gae",
};

export const resolveTopicId = (id) => topicAliases[id] ?? id;
