"""BM25 + cosine + rank fusion + recall, standard library only. Toy 2-d vectors stand in for embeddings."""
import math
from collections import Counter

DOCS = {"refund": "refunds take five days", "error": "error E42 means token expired", "login": "reset your password to sign in"}
VECS = {"refund": (1.0, 0.0), "error": (0.0, 1.0), "login": (0.2, 0.9)}

def bm25(query, k1=1.2, b=0.75):
    toks = {d: t.lower().split() for d, t in DOCS.items()}
    avg = sum(map(len, toks.values())) / len(toks)
    scores = Counter()
    for term in query.lower().split():
        df = sum(term in t for t in toks.values())
        idf = math.log(1 + (len(toks) - df + 0.5) / (df + 0.5))
        for d, t in toks.items():
            tf = t.count(term)
            if tf:
                scores[d] += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * len(t) / avg))
    return [d for d, _ in scores.most_common()]

def dense(q):
    cos = lambda v: (q[0] * v[0] + q[1] * v[1]) / (math.hypot(*q) * math.hypot(*v))
    return sorted(VECS, key=lambda d: cos(VECS[d]), reverse=True)

def rrf(lists, k=60):
    s = Counter()
    for ranked in lists:
        for i, d in enumerate(ranked, 1):
            s[d] += 1 / (k + i)
    return [d for d, _ in s.most_common()]

if __name__ == "__main__":
    out = rrf([bm25("E42"), dense((0.1, 1.0))])
    assert out[0] == "error", out
    print("recall@1 =", float(out[0] == "error"))
