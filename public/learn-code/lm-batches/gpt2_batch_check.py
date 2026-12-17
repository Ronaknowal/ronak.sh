"""Check the batch contract on pretrained GPT-2 with Hugging Face Transformers.

Needs the GPT-2 weights and tokenizer already on disk. Set HF_HUB_OFFLINE=1 so
nothing is fetched; without a local copy, from_pretrained raises an error.

Run:  python gpt2_batch_check.py
"""
import torch
import torch.nn.functional as F
from transformers import AutoModelForCausalLM, AutoTokenizer, DataCollatorForLanguageModeling

IGNORE = -100
tok = AutoTokenizer.from_pretrained("gpt2")
EOS = tok.eos_token_id
tok.pad_token = tok.eos_token                       # GPT-2 ships without a padding token
texts = ["Oh dear!", "Dinah my dear!"]              # two short excerpts from Alice, chapter I
docs = [tok(t)["input_ids"] + [EOS] for t in texts]
for text, ids in zip(texts, docs):
    print(f"{text!r:18} -> {ids}  {[tok.decode([i]) for i in ids]}")


def load(implementation):
    return AutoModelForCausalLM.from_pretrained("gpt2", attn_implementation=implementation).eval()


def slot_nll(logits, labels):
    """NLL for every prediction slot after the shift (float64 for a clean comparison)."""
    nll = F.cross_entropy(logits[:, :-1].double().transpose(1, 2), labels[:, 1:],
                          ignore_index=IGNORE, reduction="none")
    return nll, labels[:, 1:] != IGNORE


def fmt(values):
    return "[" + ", ".join(f"{v:.4f}" for v in values) + "]"


model = load("sdpa")
with torch.no_grad():
    print("\n1. Each document alone (labels = input_ids; the model shifts internally)")
    alone = []
    for ids in docs:
        x = torch.tensor([ids])
        out = model(x, labels=x)
        nll, _ = slot_nll(out.logits, x)
        alone.append(nll[0])
        print(f"   slot NLLs {fmt(nll[0])}  sum {nll.sum():.6f}  library mean {out.loss:.6f}")
    total = sum(a.sum() for a in alone)
    print(f"   token-weighted mean over 9 targets: {total / 9:.6f}")

    print("\n2. Right-padded batch: attention_mask and labels by position")
    enc = tok(texts, padding=True, return_tensors="pt")
    ids = torch.tensor([d + [EOS] * (7 - len(d)) for d in docs])
    mask = torch.tensor([[1] * len(d) + [0] * (7 - len(d)) for d in docs])
    labels = ids.masked_fill(mask == 0, IGNORE)
    out = model(ids, attention_mask=mask, labels=labels)
    nll, counted = slot_nll(out.logits, labels)
    print(f"   tokenizer attention_mask (without EOS added): {enc['attention_mask'].tolist()}")
    print(f"   eligible targets {int(counted.sum())}, library loss {out.loss:.6f}, "
          f"explicit sum/count {nll.sum() / counted.sum():.6f}")
    print(f"   row 0 equals document A alone: {torch.allclose(nll[0][counted[0]], alone[0], atol=1e-4)}")

    print("\n3. The usual causal-LM collator when PAD and EOS share one ID")
    collate = DataCollatorForLanguageModeling(tok, mlm=False)
    features = [{"input_ids": d} for d in docs]
    batch = collate(features)
    kept = int((batch["labels"][:, 1:] != IGNORE).sum())
    print(f"   labels row 0: {batch['labels'][0].tolist()}")
    print(f"   eligible targets after collation: {kept} (the two genuine EOS targets were removed)")

    print("\n4. Left padding: positions must count real tokens")
    left_ids = torch.tensor([[EOS] * 3 + docs[0], docs[1]])
    left_mask = torch.tensor([[0, 0, 0, 1, 1, 1, 1], [1] * 7])
    counted_pos = (left_mask.cumsum(-1) - 1).clamp(min=0)
    for name, pos in (("default positions 0..6", None), ("positions = cumsum(mask) - 1", counted_pos)):
        logits = model(left_ids, attention_mask=left_mask, position_ids=pos).logits
        a_nll = slot_nll(logits[:1, 3:], left_ids[:1, 3:])[0][0]
        print(f"   {name:30} document A slot NLLs {fmt(a_nll)}")

    print("\n5. Packing both documents into one row of 11 tokens")
    packed = torch.tensor([docs[0] + docs[1]])
    reset = torch.tensor([list(range(4)) + list(range(7))])
    doc_id = torch.tensor([0] * 4 + [1] * 7)
    i = torch.arange(11)
    allowed = (i[None, :] <= i[:, None]) & (doc_id[None, :] == doc_id[:, None])
    additive = torch.zeros(11, 11).masked_fill(~allowed, torch.finfo(torch.float32).min)
    runs = [("sdpa", "stream: no mask, positions 0..10", None, None),
            ("sdpa", "positions restart, no document mask", None, reset),
            ("sdpa", "boolean document mask + restart", allowed[None, None], reset),
            ("eager", "boolean document mask + restart", allowed[None, None], reset),
            ("eager", "additive document mask + restart", additive[None, None], reset)]
    for implementation, name, attn, pos in runs:
        logits = load(implementation)(packed, attention_mask=attn, position_ids=pos).logits
        nll, _ = slot_nll(logits, packed)
        b_slots = nll[0, 4:]
        same = torch.allclose(b_slots, alone[1], atol=1e-4)
        print(f"   {implementation:5} {name:38} B slot NLLs {fmt(b_slots)} equals B alone: {same}")
