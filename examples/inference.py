"""KV sizing, and why continuous batching beats static batching. A step-count model, not a GPU benchmark."""

def kv_bytes_per_token(layers=32, kv_heads=8, head_dim=128, dtype_bytes=2):
    return 2 * layers * kv_heads * head_dim * dtype_bytes

def static_batching(lengths, slots):
    return sum(max(lengths[i:i + slots]) for i in range(0, len(lengths), slots))

def continuous_batching(lengths, slots):
    queue, active, steps = list(lengths), [], 0
    while queue or active:
        while queue and len(active) < slots:
            active.append(queue.pop(0))
        active = [n - 1 for n in active if n > 1]
        steps += 1
    return steps

if __name__ == "__main__":
    assert kv_bytes_per_token() * 8192 == 2**30
    lengths = [100, 5, 5, 5, 5, 5]
    print(static_batching(lengths, 2), continuous_batching(lengths, 2))  # 110 100
    assert continuous_batching(lengths, 2) < static_batching(lengths, 2)
