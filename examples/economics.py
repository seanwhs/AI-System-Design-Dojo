"""Cache break-even, shared GPU allocation and cost per success. All prices are illustrative."""
import math

def cache_break_even_uses(write=1.25, read=0.10):
    """Uses of a prefix, within its lifetime, before caching is cheaper. Prices relative to uncached = 1."""
    return math.floor((write - read) / (1 - read)) + 1

def allocate_gpu(total_cents, busy_seconds, capacity_seconds):
    """Charge tenants for busy time. Idle cost stays visible instead of hiding in tenant rates."""
    used = sum(busy_seconds.values())
    if capacity_seconds <= 0 or used > capacity_seconds:
        raise ValueError("busy time must fit within capacity")
    shares = {t: total_cents * s // capacity_seconds for t, s in busy_seconds.items()}
    return shares, total_cents - sum(shares.values())

def cost_per_success(total_cost, successes):
    return total_cost / successes if successes else None

if __name__ == "__main__":
    assert cache_break_even_uses() == 2
    assert cache_break_even_uses(write=2.0) == 3
    assert allocate_gpu(1000, {"a": 30, "b": 10}, 100) == ({"a": 300, "b": 100}, 600)
    assert cost_per_success(100, 80) == 1.25 and cost_per_success(5, 0) is None
    print("ok")
