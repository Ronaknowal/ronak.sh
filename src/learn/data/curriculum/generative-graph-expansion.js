// Reviewed 2026-10-12. Authoring plans for generative-model and graph-learning
// gaps, not completed lessons. Titles are placed in track-definitions sections;
// prerequisites refer to exact catalogue titles.
const S = {
  autoencoders: "https://www.deeplearningbook.org/contents/autoencoders.html",
  denoisingAutoencoders: "https://www.jmlr.org/papers/v11/vincent10a.html",
  rae: "https://arxiv.org/abs/2510.11690",
  dit: "https://arxiv.org/abs/2212.09748",
  d3pm: "https://arxiv.org/abs/2107.03006",
  mdlm: "https://arxiv.org/abs/2406.07524",
  llada: "https://arxiv.org/abs/2502.09992",
  ddpo: "https://arxiv.org/abs/2305.13301",
  diffusionDpo: "https://arxiv.org/abs/2311.12908",
  transe: "https://papers.nips.cc/paper/5071-translating-embeddings-for-modeling-multi-relational-data",
  rotate: "https://arxiv.org/abs/1902.10197",
  rgcn: "https://arxiv.org/abs/1703.06103",
  seal: "https://arxiv.org/abs/1802.09691",
  tgn: "https://arxiv.org/abs/2006.10637",
  tgat: "https://arxiv.org/abs/2002.07962",
  tgb: "https://arxiv.org/abs/2307.01026",
  graphRnn: "https://arxiv.org/abs/1802.08773",
  digress: "https://arxiv.org/abs/2209.14734",
  moleculeDiffusion: "https://arxiv.org/abs/2203.17003",
};

const T = {
  backprop: "Backpropagation & Automatic Differentiation",
  losses: "Loss Functions (CE, MSE, Focal, Contrastive, Triplet)",
  generative: "Generative Modelling: Density, Likelihood & Sampling",
  ddpm: "Denoising Diffusion Probabilistic Models (DDPM)",
  latentDiffusion: "Latent Diffusion & Stable Diffusion",
  dit: "DiT (Diffusion Transformers)",
  vit: "Vision Transformers (ViT, DeiT, Swin, DiNOv2)",
  mae: "Masked Autoencoders (MAE, BEiT, data2vec)",
  selfDistillation: "Self-Distillation (BYOL, DINO, DINOv2)",
  clm: "Causal Language Modeling (Next-Token Prediction)",
  dpo: "DPO (Direct Preference Optimization)",
  policyGradient: "Policy Gradient Methods (REINFORCE, A2C)",
  evaluation: "Evaluation Metrics for Generative Models (FID, IS, CLIP Score)",
  messagePassing: "Message Passing & Graph Convolutions (GCN, GAT, GraphSAGE)",
  graphTransformers: "Graph Transformers & Geometric Deep Learning",
  knowledgeGraphs: "Information Extraction & Knowledge Graphs",
  retrievalMetrics: "Retrieval Metrics (Recall@K, MRR, nDCG)",
  rnn: "RNNs, LSTMs & GRUs",
};

function plan(summary, prerequisites, outcomes, sequence, visual, practice, misconceptions, sources, depth, reviewFocus) {
  return { summary, outcomes, prerequisites, sequence,
    visual: { type: visual[0], question: visual[1], interaction: visual[2] },
    practice: { task: practice[0], success: practice[1] }, misconceptions, sources, depth, reviewFocus };
}

export const generativeTopics = {
  autoencoders: { title: "Autoencoders & Denoising Autoencoders", level: "intermediate" },
  rae: { title: "Representation Autoencoders (RAE) for Diffusion Latents", level: "frontier" },
  discreteDiffusion: { title: "Discrete & Masked Diffusion (D3PM, MDLM, LLaDA)", level: "frontier" },
  diffusionAlignment: { title: "Diffusion Alignment & Reward Fine-Tuning (DDPO, Diffusion-DPO)", level: "frontier" },
};

export const graphTopics = {
  linkPrediction: { title: "Link Prediction, Knowledge-Graph Embeddings & Heterogeneous GNNs (TransE, RotatE, R-GCN)", level: "advanced" },
  temporal: { title: "Temporal & Dynamic Graph Networks (TGN, TGAT)", level: "advanced" },
  graphGeneration: { title: "Graph Generative Models (GraphRNN, DiGress, Molecule Diffusion)", level: "frontier" },
};

export const generativeGraphBlueprints = {
  [generativeTopics.autoencoders.title]: plan(
    "Compress observations through a bottleneck, reconstruct them, and see why a good reconstruction does not by itself give a space you can sample from.",
    [T.backprop, T.losses],
    ["Train an encoder/decoder pair and read the reconstruction loss per example", "Explain what undercomplete, sparse and denoising objectives each force the code to keep", "Show why sampling a plain autoencoder's code space can decode to nonsense"],
    ["Reconstruct a tiny dataset through a two-unit code", "Compare a linear autoencoder with PCA on the same data", "Add sparsity and input corruption and compare the learned codes", "Decode points between and away from training codes", "Motivate a prior on the code as the bridge to VAEs"],
    ["code-space scatter with linked reconstructions", "Which regions of the code space decode to plausible observations?", "Move a probe through the code plane, change corruption level and bottleneck width, and inspect reconstructions and errors live"],
    ["Fit linear and nonlinear autoencoders to a supplied dataset and audit their codes", "Reconstruction, PCA comparison, held-out error and decoded off-manifold probes are reported separately"],
    ["Low reconstruction error does not make an autoencoder a generative model", "A wider bottleneck is not automatically a better representation"],
    [S.autoencoders, S.denoisingAutoencoders], "core",
    "State the linear-autoencoder/PCA subspace result precisely (same span, not necessarily the same basis) and keep denoising corruption out of evaluation inputs."),

  [generativeTopics.rae.title]: plan(
    "Replace a reconstruction-trained VAE latent with a frozen pretrained representation encoder plus a trained decoder, then examine what changes when a diffusion transformer must model that high-dimensional semantic latent.",
    [T.latentDiffusion, T.dit, T.selfDistillation, T.mae],
    ["Contrast VAE latents with frozen representation-encoder latents by dimension, semantics and reconstruction quality", "Explain why high-dimensional latents change DiT width, noise-schedule and head requirements", "Read reported convergence and FID claims against their guidance, resolution and training-compute conditions"],
    ["Encode the same images with a VAE and a frozen DINO-style encoder", "Train only a decoder and measure reconstruction", "Diffuse in each latent space with matched compute", "Relate token dimension to required transformer width", "Shift the noise schedule for dimension and add a wide shallow head", "Compare samples, FID and training curves honestly"],
    ["paired latent-space comparison with noise-level traces", "What signal survives at a given noise level when the latent dimension grows?", "Change latent dimension, schedule shift and model width while tracking signal-to-noise and a recorded loss curve"],
    ["Audit a reported RAE-versus-VAE result for a stated image resolution", "Encoder, decoder, guidance, sampler steps and compute are matched or explicitly disclosed before any quality claim"],
    ["A frozen semantic encoder is not automatically a good reconstruction latent", "A lower FID at one setting does not show a latent space is universally better", "Removing representation-alignment losses does not mean representation learning no longer matters"],
    [S.rae, S.dit], "frontier",
    "Recheck reported FID values, model sizes and guidance settings against the current paper version; label recent results as frontier claims."),

  [generativeTopics.discreteDiffusion.title]: plan(
    "Corrupt tokens rather than adding Gaussian noise, learn to reverse that corruption, and compare masked diffusion language models with left-to-right generation.",
    [T.ddpm, T.clm],
    ["Define a discrete forward process with transition matrices and an absorbing mask state", "Derive the masked-diffusion training loss as a weighted masked-token cross-entropy", "Compare parallel unmasking with autoregressive decoding on likelihood, speed and controllability"],
    ["Corrupt a short sentence with uniform and absorbing transitions", "Write the categorical forward marginals", "Train a denoiser to predict masked tokens", "Weight the loss over mask rates and relate it to a likelihood bound", "Sample by unmasking several tokens per step", "Compare with next-token generation on the same prompt"],
    ["token-corruption timeline with per-step unmasking", "Which tokens are fixed together, and what can a later step still change?", "Change mask rate, unmasking schedule and tokens committed per step, and inspect predictions and bound contributions directly"],
    ["Implement absorbing-state corruption and a masked-token loss for a toy vocabulary", "Forward marginals match simulation, the loss weights are derived, and parallel-decoding failure cases are shown"],
    ["Masked diffusion is not BERT with a sampler bolted on; the mask-rate weighting is what makes it a likelihood bound", "Fewer sampling steps do not come free; committing many tokens at once can break dependencies between them"],
    [S.d3pm, S.mdlm, S.llada], "frontier",
    "Keep continuous-time and discrete-time loss weightings distinct; refresh large-model claims against current releases."),

  [generativeTopics.diffusionAlignment.title]: plan(
    "Fine-tune a pretrained diffusion model toward a reward or preference signal and keep track of what the reward actually measures.",
    [T.ddpm, T.dpo, T.policyGradient, T.evaluation],
    ["Frame denoising as a multi-step decision process for policy-gradient fine-tuning", "Adapt DPO's preference objective to diffusion likelihood bounds", "Detect reward over-optimization through held-out preference and diversity checks"],
    ["Score generated samples with a toy reward", "Treat each denoising step as an action and compute a policy-gradient update", "Replace the reward with paired preferences and derive a Diffusion-DPO loss", "Regularize toward the reference model", "Measure held-out preference, diversity and reward drift"],
    ["reward versus held-out quality curve", "When does a rising reward stop meaning better samples?", "Change regularization strength and training steps, and compare training reward, held-out preference and sample diversity side by side"],
    ["Fine-tune a small sampler on a supplied preference set and report the result", "Reward, held-out preference, diversity and reference divergence are reported separately; any over-optimization is shown, not hidden"],
    ["A higher reward-model score is not proof that people prefer the samples", "Diffusion-DPO does not require an exact sample likelihood; it relies on a bound and that approximation matters"],
    [S.ddpo, S.diffusionDpo], "frontier",
    "Separate online reward optimization from offline preference optimization; avoid presenting a specific reward model as a quality ground truth."),

  [graphTopics.linkPrediction.title]: plan(
    "Predict missing edges and typed relations, from scoring node pairs to embedding knowledge-graph triples, without leaking the edges being predicted.",
    [T.messagePassing, T.knowledgeGraphs, T.retrievalMetrics],
    ["Build leakage-free link-prediction splits with negative sampling", "Score triples with translation and rotation embeddings and relate each to the relation patterns it can express", "Add relation-specific weights to message passing and compare with a shallow embedding baseline"],
    ["Hide edges and build a valid training graph", "Sample negatives and score node pairs", "Rank candidates with filtered MRR and Hits@K", "Embed triples with TransE and RotatE", "Test symmetric, inverse and compositional relations", "Encode typed neighbors with R-GCN and compare"],
    ["embedding plane with relation vectors and ranked candidate lists", "Can this scoring function represent this relation pattern at all?", "Edit entity and relation vectors, held-out edges and negatives, and inspect scores, ranks and filtered metrics directly"],
    ["Evaluate two link predictors on a supplied knowledge graph", "Splits, negative sampling, filtered ranking and relation-pattern failures are reported explicitly"],
    ["Message passing over held-out edges is leakage, not a strong baseline", "Raw and filtered ranking metrics are not interchangeable", "TransE cannot represent symmetric relations without collapsing the relation vector"],
    [S.transe, S.rotate, S.rgcn, S.seal], "specialist",
    "State the filtered-ranking protocol and the inductive/transductive split precisely; check relation-pattern claims with concrete vectors."),

  [graphTopics.temporal.title]: plan(
    "Learn from graphs whose edges arrive over time, so every prediction may use only events that had already happened.",
    [T.messagePassing, T.rnn],
    ["Represent a graph as a timestamped event stream and build chronological splits", "Trace per-node memory updates and time-encoded attention over past neighbors", "Diagnose temporal leakage and evaluate with time-respecting negatives"],
    ["Turn interactions into timestamped events", "Show how a static snapshot leaks the future", "Update node memories event by event", "Encode time differences and attend over past neighbors", "Batch events without reading ahead", "Evaluate with historical and random negatives"],
    ["event timeline linked to a node-memory table", "What did this node know at the moment of prediction?", "Step through events, change the batch size and neighbor window, and see which information each prediction may use"],
    ["Implement a time-respecting split and a memory update for a small interaction log", "No prediction reads a later event; negative-sampling choice and its effect on metrics are reported"],
    ["Shuffling edges before splitting a temporal graph produces an invalid evaluation", "Larger event batches are not only faster; they can hide intra-batch dependencies"],
    [S.tgn, S.tgat, S.tgb], "specialist",
    "Make the batch-level information boundary explicit and match negative-sampling protocols to the benchmark being cited."),

  [graphTopics.graphGeneration.title]: plan(
    "Generate whole graphs, such as molecules, while respecting that the same graph has many node orderings and that validity constraints come from the domain.",
    [T.graphTransformers, T.ddpm],
    ["Explain why node-ordering ambiguity complicates graph likelihood", "Compare sequential generation with permutation-equivariant discrete diffusion", "Evaluate generated graphs on validity, uniqueness, novelty and distribution statistics"],
    ["Count the orderings of a small graph", "Generate a graph node by node with an ordering", "Corrupt node and edge types with discrete diffusion", "Denoise with an equivariant network", "Add 3D coordinates for molecules", "Score validity and distribution match"],
    ["graph sequence and noising-denoising panel with statistics", "Is the generator choosing a graph or just one of its orderings?", "Change ordering, noise level and constraint checks, and compare degree, cycle and validity statistics directly"],
    ["Evaluate a supplied set of generated molecular graphs", "Validity, uniqueness, novelty and distribution metrics are reported separately with their known blind spots"],
    ["A valid molecule is not necessarily a useful or synthesizable one", "Matching degree statistics does not show the generator learned global structure"],
    [S.graphRnn, S.digress, S.moleculeDiffusion], "frontier",
    "Keep chemical validity checks tool-based and avoid presenting benchmark validity as real-world usefulness."),
};
