"""GPT-2 (2019) asked to continue the notice after "TL;DR:". It was never trained to follow instructions."""
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

from notice import NOTICE

torch.set_num_threads(4)
tokenizer = AutoTokenizer.from_pretrained("gpt2")
model = AutoModelForCausalLM.from_pretrained("gpt2").eval()
prompt = tokenizer(" ".join(NOTICE) + "\nTL;DR:", return_tensors="pt")


def continue_text(**choice):
    out = model.generate(**prompt, max_new_tokens=45, pad_token_id=tokenizer.eos_token_id, **choice)
    return tokenizer.decode(out[0, prompt.input_ids.shape[1]:], skip_special_tokens=True).strip()


print("most likely token each time:\n ", continue_text(do_sample=False))
for seed in range(3):
    torch.manual_seed(seed)
    print(f"\nsampled from the best two, seed {seed}:\n ", continue_text(do_sample=True, top_k=2))
