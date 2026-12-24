"""The library calls around a multilingual encoder, with a tiny random model: shapes only, no useful answers."""
import torch
from transformers import XLMRobertaConfig, XLMRobertaForSequenceClassification

torch.manual_seed(0)
config = XLMRobertaConfig(vocab_size=1000, hidden_size=32, num_hidden_layers=2, num_attention_heads=4,
                          intermediate_size=64, max_position_embeddings=66, num_labels=4)
model = XLMRobertaForSequenceClassification(config).eval()

# Two texts as piece numbers: <s> is 0, </s> is 2, padding is 1. No number says which language a text is in.
pieces = torch.tensor([[0, 17, 254, 9, 2], [0, 803, 61, 2, 1]])
with torch.no_grad():
    scores = model(input_ids=pieces, attention_mask=(pieces != 1).long()).logits
print("one vocabulary table:", tuple(model.roberta.embeddings.word_embeddings.weight.shape))
print("scores, one row per text and one column per topic:", tuple(scores.shape))
