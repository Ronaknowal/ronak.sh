"""The library route. NOT RUN for this lesson: neither the model weights nor the rouge-score package was on the machine."""
from rouge_score import rouge_scorer
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

from notice import NOTICE

name = "facebook/bart-large-cnn"  # trained on news articles with bullet-point summaries
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForSeq2SeqLM.from_pretrained(name)

inputs = tokenizer(" ".join(NOTICE), return_tensors="pt", truncation=True, max_length=1024)
ids = model.generate(**inputs, num_beams=4, min_length=10, max_length=60)
summary = tokenizer.decode(ids[0], skip_special_tokens=True)
print(summary)

reference = "The Tarn Island ferry stops on Monday for nine days. A smaller boat will carry passengers but no cars."
scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=False)
for metric, s in scorer.score(reference, summary).items():
    print(metric, f"P {s.precision:.3f}  R {s.recall:.3f}  F1 {s.fmeasure:.3f}")
