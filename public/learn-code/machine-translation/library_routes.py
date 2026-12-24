"""The same steps with maintained tools. NOT run for this lesson: it needs a download and two packages.

  pip install transformers sentencepiece torch sacrebleu unbabel-comet
"""
sources = ["No es posible abrir la carpeta", "Guardar los cambios antes de cerrar"]
references = ["Cannot open the folder", "Save the changes before closing"]


def translate():
    from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
    name = "Helsinki-NLP/opus-mt-es-en"                     # a Spanish-English encoder-decoder
    tokenizer, model = AutoTokenizer.from_pretrained(name), AutoModelForSeq2SeqLM.from_pretrained(name)
    batch = tokenizer(sources, return_tensors="pt", padding=True)
    # length_penalty is the exponent on the length: larger values favour longer outputs
    ids = model.generate(**batch, num_beams=4, length_penalty=1.0, max_new_tokens=60)
    return tokenizer.batch_decode(ids, skip_special_tokens=True)


def count(outputs):
    from sacrebleu.metrics import BLEU, CHRF
    for metric in (BLEU(), CHRF()):
        # outputs first; then a list of reference sets, here one set
        print(metric.corpus_score(outputs, [references]))
        print("  report this too:", metric.get_signature())


def judge(outputs):
    from comet import download_model, load_from_checkpoint
    model = load_from_checkpoint(download_model("Unbabel/wmt22-comet-da"))
    rows = [{"src": s, "mt": o, "ref": r} for s, o, r in zip(sources, outputs, references)]
    print(model.predict(rows, batch_size=8, gpus=0).system_score)


if __name__ == "__main__":
    outputs = translate()
    print(outputs)
    count(outputs)
    judge(outputs)
# Two systems with the same references, from the command line (paired tests):
#   sacrebleu references.txt -i system-a.txt system-b.txt -m bleu chrf --paired-bs
#   comet-compare -s sources.txt -t system-a.txt system-b.txt -r references.txt
