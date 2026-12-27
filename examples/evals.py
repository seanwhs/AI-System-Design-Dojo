"""Uncertainty, paired comparison, ranking metrics and judge calibration. Standard library only."""
import math

def wilson(passed, n, z=1.96):
    p, d = passed / n, 1 + z * z / n
    mid = (p + z * z / (2 * n)) / d
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return mid - half, mid + half

def mcnemar_exact(regressed, fixed):
    """Two-sided p-value using only the cases whose result changed."""
    n = regressed + fixed
    if n == 0:
        return 1.0
    tail = sum(math.comb(n, i) for i in range(min(regressed, fixed) + 1)) / 2**n
    return min(1.0, 2 * tail)

def mrr(rankings, relevant):
    return sum(next((1 / i for i, d in enumerate(r, 1) if d in rel), 0) for r, rel in zip(rankings, relevant)) / len(rankings)

def kappa(human, judge):
    n = len(human)
    agree = sum(h == j for h, j in zip(human, judge)) / n
    h, j = sum(human) / n, sum(judge) / n
    chance = h * j + (1 - h) * (1 - j)
    return None if chance == 1 else (agree - chance) / (1 - chance)

if __name__ == "__main__":
    low, high = wilson(90, 100)
    assert (round(low, 3), round(high, 3)) == (0.826, 0.945)
    assert mcnemar_exact(3, 0) == 0.25
    assert mrr([["a", "b"], ["c", "d"]], [{"b"}, {"c"}]) == 0.75
    assert kappa([1] * 9 + [0], [1] * 10) == 0
    print("ok", round(low, 3), round(high, 3))
