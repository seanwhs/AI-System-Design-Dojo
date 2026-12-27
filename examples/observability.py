"""Multiwindow burn-rate alerts, missing-data detection and safe span attributes. Standard library only."""

RULES = [("page", "1h", "5m", 14.4), ("page", "6h", "30m", 6), ("ticket", "3d", "6h", 1)]

def burn(bad, total, slo):
    return (bad / total) / (1 - slo) if total else None

def evaluate(windows, slo):
    """windows maps a name to (bad, total). No traffic data is an alert, not a pass."""
    if any(burn(*windows.get(w, (0, 0)), slo) is None for _, long, short, _ in RULES for w in (long, short)):
        return "no_data"
    for severity, long, short, limit in RULES:
        if burn(*windows[long], slo) > limit and burn(*windows[short], slo) > limit:
            return severity
    return "ok"

def span_attributes(model, input_tokens, output_tokens, tenant):
    # gen_ai.* names are still in Development: pin the version you emit. No message content.
    return {"gen_ai.operation.name": "chat", "gen_ai.request.model": model,
            "gen_ai.usage.input_tokens": input_tokens, "gen_ai.usage.output_tokens": output_tokens,
            "app.tenant.id": tenant}

if __name__ == "__main__":
    names = ["5m", "30m", "1h", "6h", "3d"]
    healthy = {n: (0, 1000) for n in names}
    assert evaluate(healthy, 0.999) == "ok"
    assert evaluate({**healthy, "1h": (20, 1000), "5m": (20, 1000)}, 0.999) == "page"
    assert evaluate({**healthy, "3d": (2, 1000), "6h": (2, 1000)}, 0.999) == "ticket"
    assert evaluate({}, 0.999) == "no_data"
    print("ok")
