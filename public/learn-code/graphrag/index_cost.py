"""Estimate the language-model work of building a GraphRAG index.

Every input below is an assumption you should replace with your own measurements:
count prompt and chunk tokens with your model's tokenizer and read prices from your
provider. The point is the structure of the cost: one extraction call per chunk per
pass, one summary call per merged element, one report per community.
"""
import math
from dataclasses import dataclass


@dataclass
class IndexPlan:
    corpus_tokens: int
    chunk_tokens: int
    overlap_tokens: int
    prompt_tokens: int          # extraction instructions and examples, sent with every chunk
    output_tokens: int          # extracted entities and relationships per call (assumed)
    gleanings: int              # extra "anything missed?" passes per chunk
    summarised_elements: int    # entities/relationships whose descriptions need merging
    summary_in: int
    summary_out: int
    reports: int                # communities across all levels
    report_in: int
    report_out: int
    price_in: float             # currency units per million input tokens
    price_out: float            # currency units per million output tokens

    def chunks(self):
        step = self.chunk_tokens - self.overlap_tokens
        return math.ceil(max(self.corpus_tokens - self.overlap_tokens, 1) / step)

    def stages(self):
        n = self.chunks()
        first_in = self.prompt_tokens + self.chunk_tokens
        # each gleaning pass resends the conversation so far plus a short request
        # (GraphRAG's 187-character continue prompt, about 47 tokens)
        glean_in = sum(first_in + k * self.output_tokens + 47 for k in range(1, self.gleanings + 1))
        return {
            "extraction": (n * (1 + self.gleanings), n * (first_in + glean_in),
                           n * (1 + self.gleanings) * self.output_tokens),
            "description summaries": (self.summarised_elements, self.summarised_elements * self.summary_in,
                                      self.summarised_elements * self.summary_out),
            "community reports": (self.reports, self.reports * self.report_in, self.reports * self.report_out),
        }

    def cost(self, tokens_in, tokens_out):
        return (tokens_in * self.price_in + tokens_out * self.price_out) / 1e6


def show(name, plan):
    print(f"{name}: {plan.chunks():,} chunks")
    total_in = total_out = 0
    for stage, (calls, tin, tout) in plan.stages().items():
        total_in, total_out = total_in + tin, total_out + tout
        print(f"  {stage:<22} {calls:>7,} calls {tin:>13,} in {tout:>11,} out "
              f"cost {plan.cost(tin, tout):>9,.2f}")
    print(f"  {'total':<22} {'':>13} {total_in:>13,} in {total_out:>11,} out "
          f"cost {plan.cost(total_in, total_out):>9,.2f}")
    print(f"  input tokens per corpus token: {total_in / plan.corpus_tokens:.1f}")


if __name__ == "__main__":
    # A one-million-token corpus cut like the GraphRAG paper's podcast set (600-token
    # chunks, 100 overlap) and reported at its four community levels (2,680 reports).
    paper_like = IndexPlan(corpus_tokens=1_000_000, chunk_tokens=600, overlap_tokens=100,
                           prompt_tokens=1_600, output_tokens=400, gleanings=1,
                           summarised_elements=5_000, summary_in=600, summary_out=150,
                           reports=2_680, report_in=4_000, report_out=1_000,
                           price_in=2.5, price_out=10.0)
    show("600-token chunks, one gleaning", paper_like)
    # The library's current default chunking: 1,200 tokens with 100 overlap.
    show("1,200-token chunks, one gleaning",
         IndexPlan(**{**paper_like.__dict__, "chunk_tokens": 1_200}))
    show("600-token chunks, no gleaning",
         IndexPlan(**{**paper_like.__dict__, "gleanings": 0}))
