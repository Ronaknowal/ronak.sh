"""The same settings in gensim. Not run for this lesson: gensim is not installed on its computer."""
from gensim.models import FastText, Word2Vec

from news_corpus import load_news

texts, _ = load_news()
settings = dict(vector_size=100, window=5, min_count=5, negative=5, ns_exponent=0.75, sample=1e-4,
                epochs=3, workers=1, seed=0)
skipgram = Word2Vec(texts, sg=1, alpha=0.025, **settings)
cbow = Word2Vec(texts, sg=0, cbow_mean=1, alpha=0.05, **settings)
fasttext = FastText(texts, sg=1, alpha=0.05, min_n=3, max_n=6, bucket=100_000, **settings)

print(skipgram.wv.most_similar("microsoft", topn=5))
print(skipgram.wv.most_similar(positive=["paris", "japan"], negative=["france"], topn=5))   # leaves inputs out
print(fasttext.wv["coffeeshops"][:5])                                                      # never seen: built from pieces
